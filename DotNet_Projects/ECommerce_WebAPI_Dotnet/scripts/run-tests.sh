#!/usr/bin/env bash
# Runs all unit + integration tests (xUnit and NUnit). Integration tests use isolated ecom_test_* databases and never touch the dev DBs.
. "$(dirname "$0")/_common.sh"
dotnet test "$ROOT/ECommerce_WebAPI_Dotnet.sln" -nologo --verbosity minimal "$@"
