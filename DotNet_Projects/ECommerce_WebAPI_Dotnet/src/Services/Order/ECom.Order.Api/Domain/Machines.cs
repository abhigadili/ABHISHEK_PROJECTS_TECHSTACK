namespace ECom.Order.Api.Domain;

public enum SagaState { AwaitingInventory, AwaitingPayment, AwaitingShipment, Completed, CompensatingRefund, CompensatingInventory, Cancelled }
public enum SagaEvent { InventoryReserved, InventoryReservationFailed, PaymentSucceeded, PaymentFailed, ShipmentCreated, ShipmentFailed, PaymentRefunded, InventoryReleased, Timeout }
public enum SagaAction { SendProcessPayment, SendCreateShipment, SendReleaseInventory, SendRefundPayment, ConfirmOrder, CancelOrder }
public record SagaStep(SagaState Next, IReadOnlyList<SagaAction> Actions)
{
    public static SagaStep Stay(SagaState s) => new(s, Array.Empty<SagaAction>());
    public static SagaStep To(SagaState s, params SagaAction[] a) => new(s, a);
}

/// <summary>
/// The order saga as a PURE state machine (no I/O) so every happy path, failure path and compensation is unit-testable.
/// Happy path:  AwaitingInventory -> AwaitingPayment -> AwaitingShipment -> Completed.
/// Compensation: payment failed -> release stock; shipment failed -> refund payment -> release stock -> Cancelled.
/// </summary>
public static class OrderSagaMachine
{
    public static SagaStep Handle(SagaState state, SagaEvent ev) => (state, ev) switch
    {
        (SagaState.AwaitingInventory, SagaEvent.InventoryReserved) => SagaStep.To(SagaState.AwaitingPayment, SagaAction.SendProcessPayment),
        (SagaState.AwaitingInventory, SagaEvent.InventoryReservationFailed) => SagaStep.To(SagaState.Cancelled, SagaAction.CancelOrder),
        (SagaState.AwaitingInventory, SagaEvent.Timeout) => SagaStep.To(SagaState.CompensatingInventory, SagaAction.SendReleaseInventory),

        (SagaState.AwaitingPayment, SagaEvent.PaymentSucceeded) => SagaStep.To(SagaState.AwaitingShipment, SagaAction.SendCreateShipment),
        (SagaState.AwaitingPayment, SagaEvent.PaymentFailed) => SagaStep.To(SagaState.CompensatingInventory, SagaAction.SendReleaseInventory),
        (SagaState.AwaitingPayment, SagaEvent.Timeout) => SagaStep.To(SagaState.CompensatingInventory, SagaAction.SendReleaseInventory),

        (SagaState.AwaitingShipment, SagaEvent.ShipmentCreated) => SagaStep.To(SagaState.Completed, SagaAction.ConfirmOrder),
        (SagaState.AwaitingShipment, SagaEvent.ShipmentFailed) => SagaStep.To(SagaState.CompensatingRefund, SagaAction.SendRefundPayment),
        (SagaState.AwaitingShipment, SagaEvent.Timeout) => SagaStep.To(SagaState.CompensatingRefund, SagaAction.SendRefundPayment),

        (SagaState.CompensatingRefund, SagaEvent.PaymentRefunded) => SagaStep.To(SagaState.CompensatingInventory, SagaAction.SendReleaseInventory),
        (SagaState.CompensatingInventory, SagaEvent.InventoryReleased) => SagaStep.To(SagaState.Cancelled, SagaAction.CancelOrder),

        // a payment that succeeds AFTER we gave up must be refunded (orphan payment)
        (SagaState.Cancelled or SagaState.CompensatingInventory or SagaState.CompensatingRefund, SagaEvent.PaymentSucceeded) => SagaStep.To(state, SagaAction.SendRefundPayment),

        _ => SagaStep.Stay(state)    // duplicate / late / irrelevant reply -> ignore
    };

    public static bool IsTerminal(SagaState s) => s is SagaState.Completed or SagaState.Cancelled;
}

public enum ReturnEvent { Approve, Reject, MarkReceived, PaymentRefunded, PaymentRefundFailed, InventoryRestocked }
public enum ReturnAction { SendRefundPayment, SendRestock, PublishCompleted }
public record ReturnStep(ReturnStatus Next, IReadOnlyList<ReturnAction> Actions);

/// <summary>Return / refund saga: Requested -> Approved -> (goods received) RefundPending -> Restocking -> Completed.</summary>
public static class ReturnSagaMachine
{
    public static ReturnStep Handle(ReturnStatus s, ReturnEvent e) => (s, e) switch
    {
        (ReturnStatus.Requested, ReturnEvent.Approve) => new(ReturnStatus.Approved, Array.Empty<ReturnAction>()),
        (ReturnStatus.Requested, ReturnEvent.Reject) => new(ReturnStatus.Rejected, Array.Empty<ReturnAction>()),
        (ReturnStatus.Approved, ReturnEvent.MarkReceived) => new(ReturnStatus.RefundPending, new[] { ReturnAction.SendRefundPayment }),
        (ReturnStatus.RefundPending, ReturnEvent.PaymentRefunded) => new(ReturnStatus.Restocking, new[] { ReturnAction.SendRestock }),
        (ReturnStatus.RefundPending, ReturnEvent.PaymentRefundFailed) => new(ReturnStatus.Failed, Array.Empty<ReturnAction>()),
        (ReturnStatus.Restocking, ReturnEvent.InventoryRestocked) => new(ReturnStatus.Completed, new[] { ReturnAction.PublishCompleted }),
        _ => new(s, Array.Empty<ReturnAction>())
    };
}
