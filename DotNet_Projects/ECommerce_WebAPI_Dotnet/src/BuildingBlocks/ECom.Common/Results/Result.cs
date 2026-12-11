namespace ECom.Common.Results;

/// <summary>Result pattern: explicit success/failure instead of exceptions for expected business failures.</summary>
public record Error(string Code, string Message)
{
    public static readonly Error None = new(string.Empty, string.Empty);
    public static Error NotFound(string what) => new("not_found", $"{what} was not found.");
    public static Error Conflict(string msg) => new("conflict", msg);
    public static Error Validation(string msg) => new("validation", msg);
    public static Error Forbidden(string msg) => new("forbidden", msg);
}

public class Result
{
    protected Result(bool ok, Error error) { IsSuccess = ok; Error = error; }
    public bool IsSuccess { get; }
    public bool IsFailure => !IsSuccess;
    public Error Error { get; }
    public static Result Success() => new(true, Error.None);
    public static Result Failure(Error e) => new(false, e);
    public static Result<T> Success<T>(T value) => new(value, true, Error.None);
    public static Result<T> Failure<T>(Error e) => new(default, false, e);
}

/// <summary>Generic result carrying a value; supports Map/Bind composition.</summary>
public sealed class Result<T> : Result
{
    internal Result(T? value, bool ok, Error error) : base(ok, error) { _value = value; }
    private readonly T? _value;
    public T Value => IsSuccess ? _value! : throw new InvalidOperationException("Result is a failure: " + Error.Message);
    public Result<TOut> Map<TOut>(Func<T, TOut> f) => IsSuccess ? Success(f(Value)) : Failure<TOut>(Error);
    public Result<TOut> Bind<TOut>(Func<T, Result<TOut>> f) => IsSuccess ? f(Value) : Failure<TOut>(Error);
    public TOut Match<TOut>(Func<T, TOut> ok, Func<Error, TOut> fail) => IsSuccess ? ok(Value) : fail(Error);
}
