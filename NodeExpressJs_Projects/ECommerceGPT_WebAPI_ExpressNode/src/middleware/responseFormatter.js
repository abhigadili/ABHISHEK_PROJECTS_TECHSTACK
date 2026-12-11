/** Custom middleware #2: uniform response envelope. Controllers call res.ok(data) / res.created(data) / res.paginated(items, meta) / res.noContent(). */
export function responseFormatter(req, res, next) {
  const body = (data, meta) => ({
    success: true,
    data,
    ...(meta ? { meta } : {}),
    requestId: req.id,
  });
  res.ok = (data, meta) => res.status(200).json(body(data, meta));
  res.created = (data, location) => {
    if (location) res.location(location);
    return res.status(201).json(body(data));
  };
  res.accepted = (data) => res.status(202).json(body(data));
  res.paginated = (items, meta) => res.status(200).json(body(items, meta));
  res.noContent = () => res.status(204).end();
  next();
}
