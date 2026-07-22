from django.db import models
from django.utils.text import slugify
from common.models import TimeStampedModel


class Service(TimeStampedModel):
    title = models.CharField(max_length=150,unique=True)
    title_slug = models.CharField(max_length=250,unique=True)
    slug = models.SlugField(unique=True,blank=True)
    short_description = models.CharField(max_length=250)
    description = models.TextField()
    icon = models.ImageField(upload_to ="services/icon/")
    price = models.PositiveBigIntegerField(null=True,blank=True,help_text="base price(optional)")
    is_active = models.BooleanField(default=True)
    order = models.PositiveSmallIntegerField(default=0,)
    
    class Meta:
        ordering = ("order","title")
        verbose_name = "Service"
        verbose_name_plural = "Services"
    def save(self,*args,**kwargs):
        if not self.slug:
            self.slug = slugify(self.title_slug)
        super().save(*args,**kwargs)
    def __str__(self):
        
        return self.title