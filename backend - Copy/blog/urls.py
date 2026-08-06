from django.urls import path

from .views import PostDetailView, PostListView, CategoryListView

app_name = "blog"

urlpatterns = [
    path("", PostListView.as_view(), name="post-list"),
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path("<slug:slug>/", PostDetailView.as_view(), name="post-detail"),
]