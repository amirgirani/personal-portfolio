from django.db import models
from django.utils.text import slugify
from common.models import TimeStampedModel

class Category(TimeStampedModel):
    title = models.CharField(max_length=100, unique=True)

    title_slug = models.CharField(
        max_length=100,
        blank=True,
        help_text="English text used for URL generation.",
    )

    slug = models.SlugField(unique=True, blank=True)

    class Meta:
        ordering = ("title",)

    def save(self, *args, **kwargs):
        if not self.slug:
            source = self.title_slug or self.title
            self.slug = slugify(source)

        super().save(*args, **kwargs)

    def __str__(self):
        return self.title
  
  
class Post(TimeStampedModel):
    class Status(models.TextChoices):
        DRAFT = 'draft','DRAFT'  
        PUBLISHED = 'published','PUBLISHED'  
    title = models.CharField(max_length=200,unique=True)
    title_slug = models.CharField(max_length=250,unique=True)
    slug = models.SlugField(unique=True,blank=True)
    category = models.ForeignKey(Category,on_delete=models.CASCADE,related_name='posts')
    excerpt = models.CharField(max_length=255)
    content = models.CharField()
    thumbnail = models.ImageField(upload_to = "blog/thumbnails/",null = True,blank = True)
    status = models.CharField(max_length=20,choices=Status.choices,blank=True)
    published_at = models.DateTimeField(blank=True,null=True)
    class Meta:
        ordering = ("-published_at", "-created_at")
        verbose_name = "Post"
        verbose_name_plural = "Posts"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title_slug)

        super().save(*args, **kwargs)

    def __str__(self):
        return self.title
