from django.shortcuts import render

from rest_framework.generics import RetrieveUpdateDestroyAPIView, ListAPIView
from rest_framework.serializers import ModelSerializer

from .models import ChatSession, Message

class ChatSessionSerializer(ModelSerializer):
    class Meta:
        model = ChatSession
        fields = ['id', 'title', 'started_at']

class MessageSerializer(ModelSerializer):
    class Meta:
        model = Message
        fields = "__all__"

class ChatSessionsMessageSerializer(ModelSerializer):
    messages = MessageSerializer(many=True, read_only=True)

    class Meta:
        model = ChatSession
        fields = ['id', 'title', 'started_at', 'messages']

class ChatListView(ListAPIView):
    queryset = ChatSession.objects.all()
    serializer_class = ChatSessionSerializer

class ChatView(RetrieveUpdateDestroyAPIView):
    queryset = ChatSession.objects.all()
    lookup_field = "id"
    lookup_url_kwarg = "chat_id"
    serializer_class = ChatSessionsMessageSerializer

    def get_queryset(self):
        return ChatSession.objects.prefetch_related('messages').all()
