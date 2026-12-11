namespace ECom.Common.Results;

public class NotFoundException(string message) : Exception(message);
public class ConflictException(string message) : Exception(message);
public class ForbiddenException(string message) : Exception(message);
public class BusinessRuleException(string message) : Exception(message);
