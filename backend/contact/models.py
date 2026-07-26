from django.db import models
from django.utils import timezone
from common.models import TimeStampedModel


class Contact(TimeStampedModel):
    class Status(models.TextChoices):
        NEW = "new", "New"
        IN_PROGRESS = "in_progress", "In Progress"
        REPLIED = "replied", "Replied"
        CLOSED = "closed", "Closed"

    full_name = models.CharField(max_length=150,verbose_name="Full Name",)
    phone = models.CharField(max_length=15,verbose_name="Phone Number",help_text="Customer phone number",)
    email = models.EmailField(blank=True,null=True,verbose_name="Email",)
    telegram_username = models.CharField(max_length=100,blank=True, null=True,verbose_name="Telegram ID",help_text="Example: @username",)
    subject = models.CharField(max_length=200,verbose_name="Subject",)
    message = models.TextField(verbose_name="Message",)
    status = models.CharField(max_length=20,choices=Status.choices,default=Status.NEW,verbose_name="Status",)
    is_read = models.BooleanField(default=False,verbose_name="Is Read",)
    replied_at = models.DateTimeField(blank=True,null=True,verbose_name="Replied At",)
    class Meta:
        ordering = ("-created_at",)
        verbose_name = "Contact"
        verbose_name_plural = "Contacts"
    def save(self, *args, **kwargs):
        if (
        self.status == self.Status.REPLIED
        and self.replied_at is None
        ):
            self.replied_at = timezone.now()

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.full_name} - {self.subject}"