using ECom.Order.Api.Domain;
using FluentAssertions;
using Xunit;

namespace ECom.Tests.Unit;

public class OrderSagaMachineTests
{
    [Fact]
    public void Happy_path_walks_inventory_payment_shipping_then_confirms()
    {
        var s = SagaState.AwaitingInventory;
        var a = OrderSagaMachine.Handle(s, SagaEvent.InventoryReserved); a.Next.Should().Be(SagaState.AwaitingPayment); a.Actions.Should().Equal(SagaAction.SendProcessPayment); s = a.Next;
        a = OrderSagaMachine.Handle(s, SagaEvent.PaymentSucceeded); a.Next.Should().Be(SagaState.AwaitingShipment); a.Actions.Should().Equal(SagaAction.SendCreateShipment); s = a.Next;
        a = OrderSagaMachine.Handle(s, SagaEvent.ShipmentCreated); a.Next.Should().Be(SagaState.Completed); a.Actions.Should().Equal(SagaAction.ConfirmOrder);
        OrderSagaMachine.IsTerminal(a.Next).Should().BeTrue();
    }

    [Fact]
    public void Out_of_stock_cancels_immediately_without_compensation()
    {
        var a = OrderSagaMachine.Handle(SagaState.AwaitingInventory, SagaEvent.InventoryReservationFailed);
        a.Next.Should().Be(SagaState.Cancelled); a.Actions.Should().Equal(SagaAction.CancelOrder);
    }

    [Fact]
    public void Payment_failure_releases_stock_then_cancels()
    {
        var a = OrderSagaMachine.Handle(SagaState.AwaitingPayment, SagaEvent.PaymentFailed);
        a.Next.Should().Be(SagaState.CompensatingInventory); a.Actions.Should().Equal(SagaAction.SendReleaseInventory);
        var b = OrderSagaMachine.Handle(a.Next, SagaEvent.InventoryReleased);
        b.Next.Should().Be(SagaState.Cancelled); b.Actions.Should().Equal(SagaAction.CancelOrder);
    }

    [Fact]
    public void Shipment_failure_refunds_payment_then_releases_stock_then_cancels()
    {
        var a = OrderSagaMachine.Handle(SagaState.AwaitingShipment, SagaEvent.ShipmentFailed);
        a.Next.Should().Be(SagaState.CompensatingRefund); a.Actions.Should().Equal(SagaAction.SendRefundPayment);
        var b = OrderSagaMachine.Handle(a.Next, SagaEvent.PaymentRefunded);
        b.Next.Should().Be(SagaState.CompensatingInventory); b.Actions.Should().Equal(SagaAction.SendReleaseInventory);
        var c = OrderSagaMachine.Handle(b.Next, SagaEvent.InventoryReleased);
        c.Next.Should().Be(SagaState.Cancelled);
    }

    [Theory]
    [InlineData(SagaState.AwaitingInventory, SagaState.CompensatingInventory, SagaAction.SendReleaseInventory)]
    [InlineData(SagaState.AwaitingPayment, SagaState.CompensatingInventory, SagaAction.SendReleaseInventory)]
    [InlineData(SagaState.AwaitingShipment, SagaState.CompensatingRefund, SagaAction.SendRefundPayment)]
    public void Timeouts_push_a_stuck_saga_through_compensation(SagaState from, SagaState to, SagaAction action)
    {
        var a = OrderSagaMachine.Handle(from, SagaEvent.Timeout);
        a.Next.Should().Be(to); a.Actions.Should().Equal(action);
    }

    [Theory]
    [InlineData(SagaState.Cancelled)]
    [InlineData(SagaState.CompensatingInventory)]
    [InlineData(SagaState.CompensatingRefund)]
    public void A_payment_that_succeeds_after_we_gave_up_is_refunded(SagaState state)
    {
        var a = OrderSagaMachine.Handle(state, SagaEvent.PaymentSucceeded);
        a.Next.Should().Be(state); a.Actions.Should().Equal(SagaAction.SendRefundPayment);
    }

    [Theory]
    [InlineData(SagaState.Completed, SagaEvent.PaymentFailed)]
    [InlineData(SagaState.Completed, SagaEvent.InventoryReserved)]
    [InlineData(SagaState.AwaitingPayment, SagaEvent.InventoryReserved)]      // duplicate reply
    [InlineData(SagaState.Cancelled, SagaEvent.InventoryReleased)]
    public void Duplicate_or_late_replies_are_ignored(SagaState state, SagaEvent ev)
    {
        var a = OrderSagaMachine.Handle(state, ev);
        a.Next.Should().Be(state); a.Actions.Should().BeEmpty();
    }
}

public class ReturnSagaMachineTests
{
    [Fact]
    public void Approved_return_refunds_then_restocks_then_completes()
    {
        var a = ReturnSagaMachine.Handle(ReturnStatus.Requested, ReturnEvent.Approve); a.Next.Should().Be(ReturnStatus.Approved);
        var b = ReturnSagaMachine.Handle(a.Next, ReturnEvent.MarkReceived); b.Next.Should().Be(ReturnStatus.RefundPending); b.Actions.Should().Equal(ReturnAction.SendRefundPayment);
        var c = ReturnSagaMachine.Handle(b.Next, ReturnEvent.PaymentRefunded); c.Next.Should().Be(ReturnStatus.Restocking); c.Actions.Should().Equal(ReturnAction.SendRestock);
        var d = ReturnSagaMachine.Handle(c.Next, ReturnEvent.InventoryRestocked); d.Next.Should().Be(ReturnStatus.Completed); d.Actions.Should().Equal(ReturnAction.PublishCompleted);
    }

    [Fact] public void Reject_is_terminal() => ReturnSagaMachine.Handle(ReturnStatus.Requested, ReturnEvent.Reject).Next.Should().Be(ReturnStatus.Rejected);
    [Fact] public void Refund_failure_marks_the_return_failed() => ReturnSagaMachine.Handle(ReturnStatus.RefundPending, ReturnEvent.PaymentRefundFailed).Next.Should().Be(ReturnStatus.Failed);

    [Theory]
    [InlineData(ReturnStatus.Requested, ReturnEvent.MarkReceived)]       // cannot receive before approval
    [InlineData(ReturnStatus.Rejected, ReturnEvent.Approve)]
    [InlineData(ReturnStatus.Completed, ReturnEvent.MarkReceived)]
    public void Illegal_transitions_do_nothing(ReturnStatus s, ReturnEvent e)
    {
        var step = ReturnSagaMachine.Handle(s, e);
        step.Next.Should().Be(s); step.Actions.Should().BeEmpty();
    }
}
