from django.db.models import Q

from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAdminUser

from .models import Contact
from .serializer import ContactCreateSerializer,ContactListSerializer,ContactAdminSerializer


class ContactCreateView(generics.CreateAPIView):
    """
    Public endpoint.
    Submit a new contact message.
    """

    serializer_class = ContactCreateSerializer
    permission_classes = [AllowAny]


class ContactListView(generics.ListAPIView):
    serializer_class = ContactListSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = Contact.objects.order_by("-created_at")

        status = self.request.query_params.get("status")
        if status:
            queryset = queryset.filter(status=status)

        is_read = self.request.query_params.get("is_read")
        if is_read is not None:
            queryset = queryset.filter(
                is_read=is_read.lower() == "true"
            )

        search = self.request.query_params.get("search")
        if search:
            queryset = queryset.filter(
                Q(full_name__icontains=search)
                | Q(phone__icontains=search)
                | Q(email__icontains=search)
                | Q(telegram_username__icontains=search)
                | Q(subject__icontains=search)
                | Q(message__icontains=search)
            )

        return queryset


class ContactDetailView(generics.RetrieveUpdateAPIView):
    """
    Admin endpoint.
    Retrieve and update a contact message.
    """

    serializer_class = ContactAdminSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        return Contact.objects.all()