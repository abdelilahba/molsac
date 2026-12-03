import 'package:flutter/material.dart';

class TrackingStep {
  final int id;
  final int orderId;
  final String status;
  final String? message;
  final DateTime? createdAt;

  TrackingStep({
    required this.id,
    required this.orderId,
    required this.status,
    this.message,
    this.createdAt,
  });

  factory TrackingStep.fromJson(Map<String, dynamic> json) {
    return TrackingStep(
      id: (json['id'] is num) ? (json['id'] as num).toInt() : int.tryParse(json['id']?.toString() ?? '0') ?? 0,
      orderId: (json['orderId'] is num) ? (json['orderId'] as num).toInt() : int.tryParse(json['orderId']?.toString() ?? '0') ?? 0,
      status: json['status']?.toString() ?? 'PENDING',
      message: json['message']?.toString(),
      createdAt: json['createdAt'] != null ? DateTime.tryParse(json['createdAt'].toString()) : null,
    );
  }

  String get statusTitleAr {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return 'تسجيل الطلب 📋';
      case 'CONFIRMED':
        return 'تأكيد الطلبية 🛍️';
      case 'SHIPPED':
        return 'تسليم لمصلحة التوصيل 🚚';
      case 'IN_TRANSIT':
        return 'الطلبية في الطريق 🛵';
      case 'DELIVERED':
        return 'تم التوصيل بنجاح ✅';
      case 'CANCELLED':
        return 'طلبية ملغية ❌';
      default:
        return 'تحديث المسار 📍';
    }
  }

  String get statusTitleFr {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return 'Commande Reçue';
      case 'CONFIRMED':
        return 'Commande Confirmée';
      case 'SHIPPED':
        return 'Expédiée / Prise en charge';
      case 'IN_TRANSIT':
        return 'En cours de livraison';
      case 'DELIVERED':
        return 'Livrée avec succès';
      case 'CANCELLED':
        return 'Annulée';
      default:
        return 'Mise à jour';
    }
  }

  IconData get icon {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return Icons.hourglass_top_rounded;
      case 'CONFIRMED':
        return Icons.check_circle_outline_rounded;
      case 'SHIPPED':
      case 'IN_TRANSIT':
        return Icons.local_shipping_rounded;
      case 'DELIVERED':
        return Icons.task_alt_rounded;
      case 'CANCELLED':
        return Icons.cancel_outlined;
      default:
        return Icons.location_on_outlined;
    }
  }

  Color get color {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return const Color(0xFFFBBF24); // Amber
      case 'CONFIRMED':
        return const Color(0xFF60A5FA); // Blue
      case 'SHIPPED':
      case 'IN_TRANSIT':
        return const Color(0xFFA78BFA); // Purple
      case 'DELIVERED':
        return const Color(0xFF34D399); // Emerald
      case 'CANCELLED':
        return const Color(0xFFF87171); // Rose
      default:
        return const Color(0xFFD4AF37); // Gold
    }
  }
}
