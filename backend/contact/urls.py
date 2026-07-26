from django.urls import path

from .views import ContactCreateView,ContactListView,ContactDetailView

app_name = "contact"

urlpatterns = [
    path(
        "",
        ContactListView.as_view(),
        name="contact-list",
    ),
    path(
        "create/",
        ContactCreateView.as_view(),
        name="contact-create",
    ),
    path(
        "<int:pk>/",
        ContactDetailView.as_view(),
        name="contact-detail",
    ),
]