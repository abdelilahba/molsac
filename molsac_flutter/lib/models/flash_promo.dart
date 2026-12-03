class FlashPromo {
  final int id;
  final String title;
  final String titleAr;
  final double discount;
  final String discountType; // "PERCENT" or "FIXED"
  final String? code;
  final double? minOrder;
  final bool isActive;
  final DateTime endsAt;
  final DateTime? startsAt;

  FlashPromo({
    required this.id,
    required this.title,
    required this.titleAr,
    required this.discount,
    this.discountType = 'PERCENT',
    this.code,
    this.minOrder,
    this.isActive = true,
    required this.endsAt,
    this.startsAt,
  });

  factory FlashPromo.fromJson(Map<String, dynamic> json) {
    return FlashPromo(
      id: (json['id'] is num) ? (json['id'] as num).toInt() : int.tryParse(json['id']?.toString() ?? '0') ?? 0,
      title: json['title']?.toString() ?? '',
      titleAr: json['titleAr']?.toString() ?? json['title']?.toString() ?? '',
      discount: (json['discount'] is num) ? (json['discount'] as num).toDouble() : double.tryParse(json['discount']?.toString() ?? '0') ?? 0.0,
      discountType: json['discountType']?.toString().toUpperCase() ?? 'PERCENT',
      code: json['code']?.toString(),
      minOrder: (json['minOrder'] is num) ? (json['minOrder'] as num).toDouble() : null,
      isActive: json['isActive'] == true || json['isActive'] == 1,
      endsAt: DateTime.tryParse(json['endsAt']?.toString() ?? '') ?? DateTime.now().add(const Duration(days: 2)),
      startsAt: json['startsAt'] != null ? DateTime.tryParse(json['startsAt'].toString()) : null,
    );
  }

  bool get isExpired => endsAt.isBefore(DateTime.now());

  Duration get remainingTime {
    final diff = endsAt.difference(DateTime.now());
    return diff.isNegative ? Duration.zero : diff;
  }

  String get formattedDiscount {
    if (discountType == 'PERCENT') {
      return '-${discount.toInt()}%';
    } else {
      return '-${discount.toInt()} DH';
    }
  }

  String get remainingTimeString {
    final rem = remainingTime;
    if (rem == Duration.zero) return 'انتهى العرض';
    final hours = rem.inHours;
    final minutes = rem.inMinutes % 60;
    final seconds = rem.inSeconds % 60;
    if (hours > 24) {
      final days = hours ~/ 24;
      return '$days يوم و ${hours % 24} ساعة';
    }
    return '${hours.toString().padLeft(2, '0')}:${minutes.toString().padLeft(2, '0')}:${seconds.toString().padLeft(2, '0')}';
  }
}
