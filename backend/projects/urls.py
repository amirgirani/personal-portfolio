from django.urls import path
from .views import *

app_name = "projrct"

urlpatterns = [
        path("", ProjectListView.as_view(), name="project-list"),
        path("<slug:slug>/", ProjectDetailView.as_view(), name="project-detail"),
]
