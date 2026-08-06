from django.db.models import Q

from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAdminUser

from .models import Contact
from .serializer import ContactCreateSerializer,ContactListSerializer,ContactAdminSerializer

from drf_spectacular.utils import extend_schema,OpenApiExample,OpenApiParameter,OpenApiResponse,OpenApiTypes
@extend_schema(
    tags=["Contact"],
    summary="Submit contact message",
    description="""
Allows visitors to submit a contact message.

Authentication is not required.
""",
    examples=[
        OpenApiExample(
            "Contact Request",
            value={
                "full_name": "Ali Ahmadi",
                "phone": "09123456789",
                "email": "ali@example.com",
                "telegram_username": "@ali_dev",
                "subject": "Portfolio Website",
                "message": "I need a portfolio website for my business."
            },
            request_only=True,
        ),
    ],
    responses={
        201: ContactCreateSerializer,
        400: OpenApiResponse(description="Validation error"),
    },
)
class ContactCreateView(generics.CreateAPIView):
    """
    Public endpoint.
    Submit a new contact message.
    """

    serializer_class = ContactCreateSerializer
    permission_classes = [AllowAny]

@extend_schema(
    tags=["Contact"],
    summary="List contact messages",
    description="""
Returns all contact messages.

Only administrators can access this endpoint.

Supports filtering and searching.
""",
    parameters=[
        OpenApiParameter(
            name="status",
            type=OpenApiTypes.STR,
            location=OpenApiParameter.QUERY,
            description="Filter by contact status.",
            required=False,
        ),
        OpenApiParameter(
            name="is_read",
            type=OpenApiTypes.BOOL,
            location=OpenApiParameter.QUERY,
            description="Filter read or unread messages.",
            required=False,
        ),
        OpenApiParameter(
            name="search",
            type=OpenApiTypes.STR,
            location=OpenApiParameter.QUERY,
            description="Search by name, phone, email, telegram username, subject or message.",
            required=False,
        ),
    ],
    responses={
        200: ContactListSerializer(many=True),
    },
)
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

@extend_schema(
    tags=["Contact"],
    summary="Retrieve or update a contact message",
    description="""
Retrieve a single contact message or update its management fields.

Only administrators can access this endpoint.
""",
    parameters=[
        OpenApiParameter(
            name="pk",
            type=OpenApiTypes.INT,
            location=OpenApiParameter.PATH,
            description="Contact message ID.",
        ),
    ],
    responses={
        200: ContactAdminSerializer,
        404: OpenApiResponse(description="Contact message not found"),
    },
)
class ContactDetailView(generics.RetrieveUpdateAPIView):
    """
    Admin endpoint.
    Retrieve and update a contact message.
    """

    serializer_class = ContactAdminSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        return Contact.objects.all()