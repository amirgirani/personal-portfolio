from django.contrib.auth import logout

from rest_framework import status
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import *
from drf_spectacular.utils import extend_schema,OpenApiExample,OpenApiResponse


def _tokens_for(user):
    """ساخت access + refresh برای کاربر"""
    refresh = RefreshToken.for_user(user)
    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }


@extend_schema(
    tags=["Authentication"],
    summary="Register a new user",
    description="""
Create a new client account.

A successful request returns the newly created user's profile
along with JWT access and refresh tokens.
""",
    examples=[
        OpenApiExample(
            "Register Example",
            value={
                "email": "john@example.com",
                "password": "StrongPassword123",
                "password_confirm": "StrongPassword123",
                "first_name": "John",
                "last_name": "Doe",
                "phone": "09123456789"
            },
            request_only=True,
        ),
    ],
    responses={
        201: OpenApiResponse(
            description="Account created successfully."
        ),
        400: OpenApiResponse(
            description="Validation error."
        ),
    },
)
class RegisterView(GenericAPIView):
    serializer_class = RegisterSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.save()

        return Response(
            {
                "success": True,
                "message": "Account created successfully.",
                "tokens": _tokens_for(user),
                "data": ProfileSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


@extend_schema(
    tags=["Authentication"],
    summary="User login",
    description="""
Authenticate a user using email and password.

Returns JWT access and refresh tokens.
""",
    examples=[
        OpenApiExample(
            "Login Example",
            value={
                "email": "admin@example.com",
                "password": "StrongPassword123"
            },
            request_only=True,
        ),
    ],
    responses={
        200: OpenApiResponse(description="Login successful"),
        400: OpenApiResponse(description="Invalid credentials"),
    },
)

class LoginView(GenericAPIView):
    serializer_class = LoginSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data["user"]
        tokens = _tokens_for(user)

        return Response(
            {
                "success": True,
                "message": "Login successful.",
                "tokens": tokens,
            },
            status=status.HTTP_200_OK,
        )


@extend_schema(
    tags=["Authentication"],
    summary="User logout",
    description="""
Blacklist the refresh token and logout the user.
""",
    examples=[
        OpenApiExample(
            "Logout Example",
            value={
                "refresh": "your_refresh_token"
            },
            request_only=True,
        ),
    ],
    responses={
        205: OpenApiResponse(description="Logout successful"),
    },
) 
class LogoutView(GenericAPIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
        except Exception:
            pass  # توکن نامعتبر — خروج همچنان انجام میشود

        logout(request)

        return Response(
            {
                "success": True,
                "message": "Logout successful.",
            },
            status=status.HTTP_200_OK,
        )


@extend_schema(
    tags=["Authentication"],
    summary="Refresh JWT tokens",
    description="""
Accepts a refresh token and returns a new access token
(and a rotated refresh token when ROTATE_REFRESH_TOKENS is on).
""",
    examples=[
        OpenApiExample(
            "Refresh Example",
            value={
                "refresh": "your_refresh_token"
            },
            request_only=True,
        ),
    ],
    responses={
        200: OpenApiResponse(description="New tokens"),
        401: OpenApiResponse(description="Invalid or expired refresh token"),
    },
)
class RefreshView(GenericAPIView):
    def post(self, request):
        from rest_framework_simplejwt.serializers import TokenRefreshSerializer
        sr = TokenRefreshSerializer(data=request.data)
        sr.is_valid(raise_exception=True)
        return Response(sr.validated_data, status=status.HTTP_200_OK)


@extend_schema(
    tags=["Authentication"],
    summary="Current user profile",
    description="""
Returns the authenticated user's profile.
""",
)
class MeView(GenericAPIView):
    serializer_class = ProfileSerializer
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = self.get_serializer(request.user)

        return Response(
            {
                "success": True,
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    def patch(self, request):
        serializer = self.get_serializer(
            request.user,
            data=request.data,
            partial=True,
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "success": True,
                "message": "Profile updated successfully.",
                "data": serializer.data,
            },
            status=status.HTTP_200_OK,
        )