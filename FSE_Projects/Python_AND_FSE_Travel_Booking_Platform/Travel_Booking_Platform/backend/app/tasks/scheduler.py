from __future__ import annotations


def start_scheduler():
    from apscheduler.schedulers.asyncio import AsyncIOScheduler

    from app.tasks import jobs

    scheduler = AsyncIOScheduler(timezone="UTC")
    common = {"max_instances": 1, "coalesce": True, "misfire_grace_time": 30}
    scheduler.add_job(jobs.expire_reservations, "interval", seconds=30, id="expire_reservations", **common)
    scheduler.add_job(jobs.process_refunds, "interval", seconds=45, id="process_refunds", **common)
    scheduler.add_job(jobs.flush_emails, "interval", seconds=60, id="flush_emails", **common)
    scheduler.add_job(jobs.send_reminders, "interval", minutes=30, id="send_reminders", **common)
    scheduler.start()
    return scheduler
