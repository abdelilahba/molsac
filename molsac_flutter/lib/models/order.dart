import 'product.dart';
import 'tracking_step.dart';

class OrderRequest {
  final String customerName;
  final String customerPhone;
  final String? notes;
  final int quantity;
  final String productId;

  OrderRequest({
    required this.customerName,
    required this.customerPhone,
    this.notes,
    this.quantity = 1,
    required this.productId,
  });

  Map<String, dynamic> toJson() {
    return {
      'customerName': customerName,
      'customerPhone': customerPhone,
      'notes': notes ?? '',
      'quantity': quantity,
      'productId': int.tryParse(productId) ?? productId,
    };
  }
}

class OrderResponse {
  final String id;
  final String customerName;
  final String customerPhone;
  final String? notes;
  final String? trackingNote;
  final int quantity;
  final String status;
  final String productId;
  final Product? product;
  final DateTime? createdAt;
  final List<TrackingStep> trackingSteps;

  OrderResponse({
    required this.id,
    required this.customerName,
    required this.customerPhone,
    this.notes,
    this.trackingNote,
    required this.quantity,
    required this.status,
    required this.productId,
    this.product,
    this.createdAt,
    this.trackingSteps = const [],
  });

  factory OrderResponse.fromJson(Map<String, dynamic> rawJson) {
    final Map<String, dynamic> json =
        (rawJson['data'] is Map<String, dynamic>) ? rawJson['data'] : rawJson;

    List<TrackingStep> steps = [];
    if (json['trackingSteps'] is List) {
      steps = (json['trackingSteps'] as List)
          .map((s) => TrackingStep.fromJson(s as Map<String, dynamic>))
          .toList();
    }

    return OrderResponse(
      id: json['id']?.toString() ?? '',
      customerName: json['customerName']?.toString() ?? '',
      customerPhone: json['customerPhone']?.toString() ?? '',
      notes: json['notes']?.toString(),
      trackingNote: json['trackingNote']?.toString(),
      quantity: (json['quantity'] is num) ? (json['quantity'] as num).toInt() : 1,
      status: json['status']?.toString() ?? 'PENDING',
      productId: json['productId']?.toString() ?? '',
      product: json['product'] != null ? Product.fromJson(json['product']) : null,
      createdAt: json['createdAt'] != null ? DateTime.tryParse(json['createdAt'].toString()) : null,
      trackingSteps: steps,
    );
  }

  String get statusTitleAr {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return 'في انتظار التأكيد 🟡';
      case 'CONFIRMED':
        return 'مأكدة وجاري التجهيز 🔵';
      case 'SHIPPED':
      case 'IN_TRANSIT':
        return 'مع الليفرور في الطريق 🟣';
      case 'DELIVERED':
        return 'تم التوصيل بنجاح 🟢';
      case 'CANCELLED':
        return 'ملغية 🔴';
      default:
        return status;
    }
  }
}
