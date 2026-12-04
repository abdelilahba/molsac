import 'package:flutter/material.dart';
import 'package:intl/intl.dart' hide TextDirection;
import '../core/constants/colors.dart';
import '../models/order.dart';
import '../models/tracking_step.dart';
import '../services/api_service.dart';
import '../services/whatsapp_service.dart';
import '../widgets/smart_product_image.dart';

class OrderTrackingScreen extends StatefulWidget {
  final String? initialPhone;

  const OrderTrackingScreen({super.key, this.initialPhone});

  @override
  State<OrderTrackingScreen> createState() => _OrderTrackingScreenState();
}

class _OrderTrackingScreenState extends State<OrderTrackingScreen> {
  late final TextEditingController _phoneController;
  bool _isLoading = false;
  List<OrderResponse> _orders = [];
  bool _hasSearched = false;

  @override
  void initState() {
    super.initState();
    _phoneController = TextEditingController(text: widget.initialPhone ?? '');
    if (widget.initialPhone != null && widget.initialPhone!.trim().isNotEmpty) {
      _searchOrders();
    }
  }

  @override
  void dispose() {
    _phoneController.dispose();
    super.dispose();
  }

  Future<void> _searchOrders() async {
    final phone = _phoneController.text.trim();
    if (phone.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('يرجى إدخال رقم الهاتف')),
      );
      return;
    }

    setState(() {
      _isLoading = true;
      _hasSearched = true;
    });

    try {
      final results = await ApiService.trackOrdersByPhone(phone);
      if (mounted) {
        setState(() {
          _orders = results;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _orders = [];
          _isLoading = false;
        });
      }
    }
  }

  String _formatDate(DateTime? dt) {
    if (dt == null) return '';
    return DateFormat('dd/MM/yyyy HH:mm').format(dt);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text(
          'تتبع الطلبيات 📦',
          style: TextStyle(
            fontWeight: FontWeight.bold,
            fontFamily: 'Cairo',
          ),
        ),
        centerTitle: true,
        backgroundColor: AppColors.surface,
        elevation: 0,
      ),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          children: [
            // Search Box Card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppColors.card,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(
                  color: AppColors.gold.withValues(alpha: 0.3),
                ),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.3),
                    blurRadius: 10,
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Text(
                    'فين وصلات طلبيتك ؟ 🚚',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 15,
                      fontWeight: FontWeight.bold,
                      fontFamily: 'Cairo',
                    ),
                    textAlign: TextAlign.right,
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'كتبي نمرة التيليفون باش درتي الطلب وشوفي التحديثات مباشرة',
                    style: TextStyle(
                      color: Colors.white70,
                      fontSize: 12,
                      fontFamily: 'Cairo',
                    ),
                    textAlign: TextAlign.right,
                  ),
                  const SizedBox(height: 14),

                  // Phone Input
                  TextField(
                    controller: _phoneController,
                    keyboardType: TextInputType.phone,
                    textDirection: TextDirection.ltr,
                    textAlign: TextAlign.left,
                    style: const TextStyle(color: Colors.white, fontSize: 14),
                    decoration: InputDecoration(
                      hintText: '0612345678',
                      hintStyle: const TextStyle(color: Colors.white30),
                      prefixIcon: const Padding(
                        padding: EdgeInsets.symmetric(horizontal: 10),
                        child: Text('🇲🇦 +212', style: TextStyle(color: AppColors.gold, fontWeight: FontWeight.bold)),
                      ),
                      prefixIconConstraints: const BoxConstraints(minWidth: 0, minHeight: 0),
                      filled: true,
                      fillColor: Colors.black.withValues(alpha: 0.4),
                      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(14),
                        borderSide: BorderSide(color: AppColors.gold.withValues(alpha: 0.3)),
                      ),
                      enabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(14),
                        borderSide: BorderSide(color: AppColors.gold.withValues(alpha: 0.3)),
                      ),
                      focusedBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(14),
                        borderSide: const BorderSide(color: AppColors.gold),
                      ),
                    ),
                    onSubmitted: (_) => _searchOrders(),
                  ),

                  const SizedBox(height: 12),

                  // Search Button
                  ElevatedButton(
                    onPressed: _isLoading ? null : _searchOrders,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.gold,
                      foregroundColor: Colors.black,
                      padding: const EdgeInsets.symmetric(vertical: 13),
                      shape: RoundedRectangleMul(14),
                      elevation: 4,
                    ),
                    child: _isLoading
                        ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(strokeWidth: 2, color: Colors.black),
                          )
                        : const Text(
                            'تتبع طلبياتي 🔍',
                            style: TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.bold,
                              fontFamily: 'Cairo',
                            ),
                          ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),

            // Results Section
            if (_hasSearched && !_isLoading) ...[
              if (_orders.isEmpty) ...[
                Container(
                  padding: const EdgeInsets.all(28),
                  decoration: BoxDecoration(
                    color: AppColors.card,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: Colors.white12),
                  ),
                  child: Column(
                    children: [
                      Icon(Icons.search_off_rounded, size: 48, color: AppColors.gold.withValues(alpha: 0.5)),
                      const SizedBox(height: 12),
                      const Text(
                        'لم يتم العثور على أي طلبية بهذا الرقم',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 14,
                          fontWeight: FontWeight.bold,
                          fontFamily: 'Cairo',
                        ),
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'تأكدي من كتابة نفس الرقم اللي استعملتيه فاش طلبتي',
                        style: TextStyle(color: Colors.white60, fontSize: 12, fontFamily: 'Cairo'),
                        textAlign: TextAlign.center,
                      ),
                    ],
                  ),
                ),
              ] else ...[
                Text(
                  'لقينا ${_orders.length} طلبية (${_phoneController.text}) :',
                  style: const TextStyle(
                    color: AppColors.gold,
                    fontSize: 13,
                    fontWeight: FontWeight.bold,
                    fontFamily: 'Cairo',
                  ),
                  textAlign: TextAlign.right,
                ),
                const SizedBox(height: 10),

                ..._orders.map((order) => _buildOrderCard(order)),
              ],
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildOrderCard(OrderResponse order) {
    final total = ((order.product?.price ?? 0) * order.quantity).toInt();
    final pName = (order.product?.nameAr != null && order.product!.nameAr!.isNotEmpty)
        ? order.product!.nameAr!
        : (order.product?.name ?? 'سلعة بوتيك بيدان');
    final pImage = order.product?.primaryImage;

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.card,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: AppColors.gold.withValues(alpha: 0.35),
          width: 1.2,
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.4),
            blurRadius: 12,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Header: Order ID + Status
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.gold.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppColors.gold.withValues(alpha: 0.4)),
                ),
                child: Text(
                  '#CMD-${order.id}',
                  style: const TextStyle(
                    color: AppColors.gold,
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                    fontFamily: 'Courier',
                  ),
                ),
              ),

              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: _getStatusColor(order.status).withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: _getStatusColor(order.status).withValues(alpha: 0.4)),
                ),
                child: Text(
                  order.statusTitleAr,
                  style: TextStyle(
                    color: _getStatusColor(order.status),
                    fontSize: 11,
                    fontWeight: FontWeight.bold,
                    fontFamily: 'Cairo',
                  ),
                ),
              ),
            ],
          ),

          const SizedBox(height: 12),

          // Product Row
          Row(
            children: [
              if (pImage != null && pImage.isNotEmpty)
                ClipRRect(
                  borderRadius: BorderRadius.circular(10),
                  child: SmartProductImage(
                    imageUrl: pImage,
                    width: 56,
                    height: 56,
                    fit: BoxFit.cover,
                    fallbackIconSize: 22,
                  ),
                ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      pName,
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                        fontSize: 13,
                        fontFamily: 'Cairo',
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 3),
                    Text(
                      'الكمية: ${order.quantity} • المجموع: $total درهم كاش',
                      style: TextStyle(
                        color: AppColors.gold.withValues(alpha: 0.9),
                        fontSize: 11,
                        fontFamily: 'Cairo',
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),

          if (order.trackingNote != null && order.trackingNote!.isNotEmpty) ...[
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: Colors.black.withValues(alpha: 0.3),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: Colors.white12),
              ),
              child: Row(
                children: [
                  const Icon(Icons.info_outline, size: 14, color: AppColors.gold),
                  const SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      order.trackingNote!,
                      style: const TextStyle(color: Colors.white70, fontSize: 11, fontFamily: 'Cairo'),
                    ),
                  ),
                ],
              ),
            ),
          ],

          const SizedBox(height: 16),
          const Divider(color: Colors.white10),
          const SizedBox(height: 8),

          // Vertical Stepper Timeline
          const Text(
            'مسار الطلبية خطوة بخطوة 📍',
            style: TextStyle(
              color: AppColors.gold,
              fontWeight: FontWeight.bold,
              fontSize: 12,
              fontFamily: 'Cairo',
            ),
            textAlign: TextAlign.right,
          ),
          const SizedBox(height: 10),

          if (order.trackingSteps.isEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Text(
                'تم تسجيل الطلب في ${_formatDate(order.createdAt)}، التحديثات الموالية ستظهر هنا.',
                style: const TextStyle(color: Colors.white60, fontSize: 11, fontFamily: 'Cairo'),
                textAlign: TextAlign.right,
              ),
            )
          else
            _buildTimeline(order.trackingSteps),

          const SizedBox(height: 14),

          // WhatsApp Help Button
          OutlinedButton.icon(
            onPressed: () {
              WhatsAppService.openWhatsApp(
                'السلام عليكم بوتيك بيدان، بغيت نسول على الطلبية ديالي رقم #CMD-${order.id}',
              );
            },
            icon: const Icon(Icons.chat_bubble_outline_rounded, size: 15, color: Color(0xFF25D366)),
            label: const Text(
              'سولنا فـ الواتساب على هاد الطلبية 💬',
              style: TextStyle(
                color: Colors.white,
                fontSize: 12,
                fontWeight: FontWeight.bold,
                fontFamily: 'Cairo',
              ),
            ),
            style: OutlinedButton.styleFrom(
              side: const BorderSide(color: Color(0xFF25D366), width: 1),
              shape: RoundedRectangleMul(12),
              padding: const EdgeInsets.symmetric(vertical: 10),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTimeline(List<TrackingStep> steps) {
    return Column(
      children: List.generate(steps.length, (index) {
        final step = steps[index];
        final isLast = index == steps.length - 1;

        return Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Left: Node icon & vertical line
            Column(
              children: [
                Container(
                  width: 28,
                  height: 28,
                  decoration: BoxDecoration(
                    color: step.color.withValues(alpha: 0.15),
                    shape: BoxShape.circle,
                    border: Border.all(color: step.color, width: 2),
                  ),
                  child: Icon(step.icon, size: 14, color: step.color),
                ),
                if (!isLast)
                  Container(
                    width: 2,
                    height: 34,
                    color: AppColors.gold.withValues(alpha: 0.3),
                  ),
              ],
            ),
            const SizedBox(width: 12),

            // Right: Content
            Expanded(
              child: Padding(
                padding: const EdgeInsets.only(top: 2, bottom: 8),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          step.statusTitleAr,
                          style: TextStyle(
                            color: step.color,
                            fontWeight: FontWeight.bold,
                            fontSize: 12,
                            fontFamily: 'Cairo',
                          ),
                        ),
                        if (step.createdAt != null)
                          Text(
                            _formatDate(step.createdAt),
                            style: const TextStyle(
                              color: Colors.white38,
                              fontSize: 10,
                              fontFamily: 'Courier',
                            ),
                          ),
                      ],
                    ),
                    if (step.message != null && step.message!.isNotEmpty) ...[
                      const SizedBox(height: 3),
                      Text(
                        step.message!,
                        style: const TextStyle(
                          color: Colors.white70,
                          fontSize: 11,
                          fontFamily: 'Cairo',
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ],
        );
      }),
    );
  }

  Color _getStatusColor(String status) {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return const Color(0xFFFBBF24);
      case 'CONFIRMED':
        return const Color(0xFF60A5FA);
      case 'SHIPPED':
      case 'IN_TRANSIT':
        return const Color(0xFFA78BFA);
      case 'DELIVERED':
        return const Color(0xFF34D399);
      case 'CANCELLED':
        return const Color(0xFFF87171);
      default:
        return AppColors.gold;
    }
  }
}

class RoundedRectangleMul extends RoundedRectangleBorder {
  RoundedRectangleMul(double radius) : super(borderRadius: BorderRadius.circular(radius));
}
