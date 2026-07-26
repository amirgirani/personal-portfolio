from django.db import models
from django.utils.text import slugify
from common.models import TimeStampedModel

class Technology(TimeStampedModel):
    name = models.CharField(max_length=100,unique=True)
    slug = models.SlugField(blank=True,unique=True)
    icon = models.ImageField(upload_to="thechnologies/icons/",blank=True,unique=True)
    class Meta:
        ordering = ("name",)
        verbose_name = "technology"
        verbose_name_plural = "technologies"
    def save(self,*args,**kwargs):
        
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args,**kwargs)
        
    def __str__(self):
        return self.name


class Project(TimeStampedModel):
    class Status(models.TextChoices):
        COMPLETED = "completes","COMPLETED"
        IN_PROGRESS = "in_progress","IN PROGRESS"
    title = models.CharField(max_length=200)
    title_slug = models.CharField(max_length=250,unique=True)
    slug = models.SlugField(blank=True,unique=True)
    short_description = models.CharField(max_length=250)
    description = models.TextField()
    thumbnail = models.ImageField(upload_to="projects/thumpnails",blank = True,null = True)
    proj_url = models.URLField(blank=True)
    technologies = models.ManyToManyField(Technology,related_name="projects",blank=True)
    status = models.CharField(max_length=20,choices=Status.choices,default=Status.COMPLETED)
    is_featured = models.BooleanField(default=False)
    order = models.PositiveSmallIntegerField(default=0)
    
    class Meta:
        ordering = ("order", "-created_at")
        verbose_name = "project"
        verbose_name_plural = "projects"
    def save(self,*args,**kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
            
        super().save(*args,**kwargs)
        
    def __str__(self):
        return self.title
    