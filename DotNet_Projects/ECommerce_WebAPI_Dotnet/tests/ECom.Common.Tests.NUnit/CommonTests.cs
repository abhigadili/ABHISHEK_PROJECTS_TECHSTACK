using ECom.Common.Linq;
using ECom.Common.Results;
using Microsoft.EntityFrameworkCore;

namespace ECom.Common.Tests.NUnit;

public class Row { public int Id { get; set; } public string Name { get; set; } = ""; public decimal Price { get; set; } public bool Active { get; set; } }
public class TestDb(DbContextOptions<TestDb> o) : DbContext(o) { public DbSet<Row> Rows => Set<Row>(); }

[TestFixture]
public class ResultTests
{
    [Test] public void Success_carries_value_and_no_error()
    {
        var r = Result.Success(42);
        Assert.Multiple(() => { Assert.That(r.IsSuccess); Assert.That(r.IsFailure, Is.False); Assert.That(r.Value, Is.EqualTo(42)); Assert.That(r.Error, Is.EqualTo(Error.None)); });
    }
    [Test] public void Failure_throws_when_value_is_read() =>
        Assert.That(() => Result.Failure<int>(Error.NotFound("Thing")).Value, Throws.InvalidOperationException);
    [Test] public void Map_and_Bind_short_circuit_on_failure()
    {
        var ok = Result.Success(2).Map(x => x * 10).Bind(x => Result.Success(x + 1));
        var bad = Result.Failure<int>(Error.Conflict("c")).Map(x => x * 10).Bind(x => Result.Success(x + 1));
        Assert.Multiple(() => { Assert.That(ok.Value, Is.EqualTo(21)); Assert.That(bad.IsFailure); Assert.That(bad.Error.Code, Is.EqualTo("conflict")); });
    }
    [Test] public void Match_picks_the_branch() =>
        Assert.That(Result.Failure<int>(Error.Validation("v")).Match(v => "ok", e => e.Code), Is.EqualTo("validation"));
    [TestCase("not_found")] public void Error_factories_use_stable_codes(string code) => Assert.That(Error.NotFound("x").Code, Is.EqualTo(code));
}

[TestFixture]
public class PagedListTests
{
    private TestDb _db = null!;
    [SetUp] public void SetUp()
    {
        _db = new TestDb(new DbContextOptionsBuilder<TestDb>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        _db.Rows.AddRange(Enumerable.Range(1, 25).Select(i => new Row { Id = i, Name = "n" + i, Price = i * 10, Active = i % 2 == 0 }));
        _db.SaveChanges();
    }
    [TearDown] public void TearDown() => _db.Dispose();

    [Test] public async Task Second_page_has_the_right_slice_and_totals()
    {
        var p = await PagedList<Row>.CreateAsync(_db.Rows.OrderBy(r => r.Id), 2, 10);
        Assert.Multiple(() => { Assert.That(p.Items.Select(i => i.Id), Is.EqualTo(Enumerable.Range(11, 10))); Assert.That(p.TotalCount, Is.EqualTo(25)); Assert.That(p.TotalPages, Is.EqualTo(3)); });
    }
    [Test] public async Task Last_page_is_partial() => Assert.That((await PagedList<Row>.CreateAsync(_db.Rows.OrderBy(r => r.Id), 3, 10)).Items, Has.Count.EqualTo(5));
    [TestCase(0, 0, 1, 1)] [TestCase(-5, 1000, 1, 100)] 
    public async Task Page_and_size_are_clamped(int page, int size, int expPage, int expSize)
    {
        var p = await PagedList<Row>.CreateAsync(_db.Rows.OrderBy(r => r.Id), page, size);
        Assert.Multiple(() => { Assert.That(p.Page, Is.EqualTo(expPage)); Assert.That(p.PageSize, Is.EqualTo(expSize)); });
    }
    [Test] public async Task Map_keeps_paging_metadata()
    {
        var p = (await PagedList<Row>.CreateAsync(_db.Rows.OrderBy(r => r.Id), 1, 5)).Map(r => r.Name);
        Assert.Multiple(() => { Assert.That(p.Items, Is.EqualTo(new[] { "n1", "n2", "n3", "n4", "n5" })); Assert.That(p.TotalCount, Is.EqualTo(25)); });
    }
}

[TestFixture]
public class LinqTests
{
    private static readonly Row[] Data = Enumerable.Range(1, 10).Select(i => new Row { Id = i, Name = "n" + i, Price = i * 10, Active = i % 2 == 0 }).ToArray();

    [Test] public void WhereIf_applies_only_when_the_condition_holds()
    {
        Assert.That(Data.AsQueryable().WhereIf(false, r => r.Active).Count(), Is.EqualTo(10));
        Assert.That(Data.AsQueryable().WhereIf(true, r => r.Active).Count(), Is.EqualTo(5));
    }
    [Test] public void OrderByProperty_sorts_by_name_case_insensitively_and_ignores_unknown_properties()
    {
        Assert.That(Data.AsQueryable().OrderByProperty("price", true).First().Id, Is.EqualTo(10));
        Assert.That(Data.AsQueryable().OrderByProperty("DROP TABLE", true).First().Id, Is.EqualTo(1));
    }
    [Test] public void Batch_splits_lazily_with_a_short_last_bucket()
    {
        var batches = Enumerable.Range(1, 7).Batch(3).ToList();
        Assert.That(batches.Select(b => b.Count), Is.EqualTo(new[] { 3, 3, 1 }));
    }
    [Test] public void RunningTotal_accumulates() =>
        Assert.That(Data.Take(4).RunningTotal(r => r.Price).Select(x => x.Running), Is.EqualTo(new[] { 10m, 30m, 60m, 100m }));
    [Test] public void PredicateBuilder_composes_And_Or_into_one_expression_that_EF_can_translate()
    {
        var p = PredicateBuilder.True<Row>().And(r => r.Active).And(r => r.Price > 30);
        Assert.That(Data.AsQueryable().Where(p).Select(r => r.Id), Is.EqualTo(new[] { 4, 6, 8, 10 }));
        var either = PredicateBuilder.False<Row>().Or(r => r.Id == 1).Or(r => r.Id == 3);
        Assert.That(Data.AsQueryable().Where(either).Select(r => r.Id), Is.EqualTo(new[] { 1, 3 }));
        var db = new TestDb(new DbContextOptionsBuilder<TestDb>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        db.Rows.AddRange(Data); db.SaveChanges();
        Assert.That(db.Rows.Where(p).Count(), Is.EqualTo(4));
    }
    [Test] public void Specification_combines_criteria_and_shaping()
    {
        var spec = new Specification<Row>(r => r.Active).And(new Specification<Row>(r => r.Price >= 40)).Shape(q => q.OrderByDescending(r => r.Id));
        Assert.That(spec.Apply(Data.AsQueryable()).Select(r => r.Id), Is.EqualTo(new[] { 10, 8, 6, 4 }));
    }
}
