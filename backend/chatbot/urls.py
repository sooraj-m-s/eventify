from django.urls import path
from .views import EvaMessageView


urlpatterns = [
    path('message/', EvaMessageView.as_view(), name='eva-message'),
]

