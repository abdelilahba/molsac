import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:provider/provider.dart';
import '../core/constants/colors.dart';
import '../models/product.dart';
import '../providers/product_provider.dart';
import '../services/api_service.dart';
import '../services/whatsapp_service.dart';
import '../widgets/gold_button.dart';
import '../widgets/order_bottom_sheet.dart';
import '../widgets/smart_product_image.dart';

class ProductDetailScreen extends StatefulWidget {
  final Product product;

  const ProductDetailScreen({super.key, required this.product});

  @override
  State<ProductDetailScreen> createState() => _ProductDetailScreenState();
}

class _ProductDetailScreenState extends State<ProductDetailScreen> {
  int _activeImageIndex = 0;
  int _quantity = 1;
  final PageController _pageController = PageController();

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final provider = Provider.of<ProductProvider>(context);
    final isFav = provider.isFavorite(widget.product.id);
    final images = widget.product.images.isNotEmpty
        ? widget.product.images
        : [widget.product.primaryImage];

    return Scaffold(
      backgroundColor: AppColors.background,
      body: CustomScrollView(
        slivers: [
          // App Bar with Image Carousel and Hero Animation
          SliverAppBar(
            expandedHeight: 400,
            pinned: true,
            backgroundColor: AppColors.background,
            leading: Padding(
              padding: const EdgeInsets.all(8.0),
              child: CircleAvatar(
                backgroundColor: Colors.black.withValues(alpha: 0.6),
                child: IconButton(
                  icon: const Icon(Icons.arrow_back,
                      color: Colors.white, size: 20),
                  onPressed: () => Navigator.pop(context),
                ),
              ),
            ),
            actions: [
              // Share button
              Padding(
                padding:
                    const EdgeInsets.symmetric(vertical: 8.0, horizontal: 4),
                child: CircleAvatar(
                  backgroundColor: Colors.black.withValues(alpha: 0.6),
                  child: IconButton(
                    icon: const FaIcon(FontAwesomeIcons.shareNodes,
                        color: Colors.white, size: 16),
                    tooltip: 'Partager',
                    onPressed: () => WhatsAppService.orderProductViaWhatsApp(
                      product: widget.product,
                      quantity: 1,
                    ),
                  ),
                ),
              ),

              // Favorite button
              Padding(
                padding: const EdgeInsets.only(top: 8.0, bottom: 8, right: 8),
                child: CircleAvatar(
                  backgroundColor: Colors.black.withValues(alpha: 0.6),
                  child: IconButton(
                    icon: Icon(
                      isFav ? Icons.favorite : Icons.favorite_border,
                      color: isFav ? AppColors.gold : Colors.white,
                      size: 20,
                    ),
                    onPressed: () => provider.toggleFavorite(widget.product.id),
                  ),
                ),
              ),
            ],
            flexibleSpace: FlexibleSpaceBar(
              background: Stack(
                children: [
                  Container(
                    color: const Color(0xFF14100E),
                    child: PageView.builder(
                      controller: _pageController,
                      itemCount: images.length,
                      onPageChanged: (idx) =>
                          setState(() => _activeImageIndex = idx),
                      itemBuilder: (context, index) {
                        final imgWidget = GestureDetector(
                          onTap: () =>
                              _openFullscreenGallery(context, images, index),
                          child: SmartProductImage(
                            imageUrl: images[index],
                            fit: BoxFit.contain,
                            fallbackIconSize: 64,
                          ),
                        );

                        if (index == 0) {
                          return Hero(
                            tag: 'product-img-${widget.product.id}',
                            child: imgWidget,
                          );
                        }
                        return imgWidget;
                      },
                    ),
                  ),

                  // Photo counter & Zoom icon overlay
                  Positioned(
                    bottom: 14,
                    right: 14,
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        if (images.length > 1)
                          Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 10, vertical: 5),
                            decoration: BoxDecoration(
                              color: Colors.black.withValues(alpha: 0.72),
                              borderRadius: BorderRadius.circular(14),
                              border: Border.all(
                                  color:
                                      AppColors.gold.withValues(alpha: 0.45)),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Icon(Icons.photo_library_outlined,
                                    size: 13, color: AppColors.gold),
                                const SizedBox(width: 5),
                                Text(
                                  '${_activeImageIndex + 1} / ${images.length}',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 11,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        const SizedBox(width: 6),
                        GestureDetector(
                          onTap: () => _openFullscreenGallery(
                              context, images, _activeImageIndex),
                          child: Container(
                            padding: const EdgeInsets.all(6),
                            decoration: BoxDecoration(
                              color: Colors.black.withValues(alpha: 0.72),
                              shape: BoxShape.circle,
                              border: Border.all(
                                  color:
                                      AppColors.gold.withValues(alpha: 0.45)),
                            ),
                            child: const Icon(Icons.zoom_in,
                                size: 16, color: AppColors.gold),
                          ),
                        ),
                      ],
                    ),
                  ),

                  // Carousel Indicators
                  if (images.length > 1)
                    Positioned(
                      bottom: 18,
                      left: 16,
                      child: Row(
                        children: List.generate(
                          images.length,
                          (idx) => AnimatedContainer(
                            duration: const Duration(milliseconds: 250),
                            margin: const EdgeInsets.only(right: 4),
                            width: _activeImageIndex == idx ? 18 : 6,
                            height: 6,
                            decoration: BoxDecoration(
                              color: _activeImageIndex == idx
                                  ? AppColors.gold
                                  : Colors.white38,
                              borderRadius: BorderRadius.circular(3),
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),

          // Multi-Angle Thumbnail Strip (when multiple photos exist)
          if (images.length > 1)
            SliverToBoxAdapter(
              child: Container(
                height: 82,
                padding: const EdgeInsets.symmetric(vertical: 10),
                decoration: const BoxDecoration(
                  color: AppColors.surface,
                  border: Border(
                    bottom: BorderSide(color: AppColors.cardBorder),
                  ),
                ),
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  itemCount: images.length,
                  separatorBuilder: (_, __) => const SizedBox(width: 10),
                  itemBuilder: (context, idx) {
                    final isActive = _activeImageIndex == idx;
                    return GestureDetector(
                      onTap: () {
                        setState(() => _activeImageIndex = idx);
                        _pageController.animateToPage(
                          idx,
                          duration: const Duration(milliseconds: 280),
                          curve: Curves.easeOutCubic,
                        );
                      },
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 200),
                        width: 62,
                        height: 62,
                        decoration: BoxDecoration(
                          color: const Color(0xFF14100E),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: isActive ? AppColors.gold : Colors.white24,
                            width: isActive ? 2 : 1,
                          ),
                          boxShadow: isActive
                              ? [
                                  BoxShadow(
                                    color:
                                        AppColors.gold.withValues(alpha: 0.25),
                                    blurRadius: 8,
                                  ),
                                ]
                              : null,
                        ),
                        clipBehavior: Clip.antiAlias,
                        child: Stack(
                          fit: StackFit.expand,
                          children: [
                            SmartProductImage(
                              imageUrl: images[idx],
                              fit: BoxFit.cover,
                              memCacheHeight: 160,
                              fallbackIconSize: 22,
                            ),
                            Positioned(
                              bottom: 2,
                              right: 2,
                              child: Container(
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 4, vertical: 1),
                                decoration: BoxDecoration(
                                  color: Colors.black.withValues(alpha: 0.72),
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: Text(
                                  '${idx + 1}',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 9,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
            ),

          // Product Details Content
          SliverToBoxAdapter(
            child: Container(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Category & Stock Status
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: AppColors.card,
                          borderRadius: BorderRadius.circular(6),
                          border: Border.all(color: AppColors.cardBorder),
                        ),
                        child: Text(
                          widget.product.category.toUpperCase(),
                          style: const TextStyle(
                            color: AppColors.gold,
                            fontSize: 11,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 1,
                          ),
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: widget.product.inStock
                              ? AppColors.success.withValues(alpha: 0.2)
                              : AppColors.error.withValues(alpha: 0.2),
                          borderRadius: BorderRadius.circular(6),
                          border: Border.all(
                            color: widget.product.inStock
                                ? AppColors.success
                                : AppColors.error,
                          ),
                        ),
                        child: Text(
                          widget.product.inStock
                              ? 'متوفر بالمحل / En stock'
                              : 'نفذ من المخزون',
                          style: TextStyle(
                            color: widget.product.inStock
                                ? Colors.green[300]
                                : Colors.red[300],
                            fontSize: 11,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),

                  // Product Title (Arabic & French)
                  if (widget.product.nameAr != null &&
                      widget.product.nameAr!.isNotEmpty)
                    Text(
                      widget.product.nameAr!,
                      style: const TextStyle(
                        color: AppColors.textPrimary,
                        fontSize: 22,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  Text(
                    widget.product.name,
                    style: TextStyle(
                      color: widget.product.nameAr != null
                          ? AppColors.textSecondary
                          : AppColors.textPrimary,
                      fontSize: 16,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Price & Quick Quantity Selector
                  Container(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 16, vertical: 12),
                    decoration: BoxDecoration(
                      color: AppColors.card,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: AppColors.cardBorder),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Prix / الثمن',
                              style: TextStyle(
                                  color: AppColors.textSecondary, fontSize: 12),
                            ),
                            Row(
                              crossAxisAlignment: CrossAxisAlignment.baseline,
                              textBaseline: TextBaseline.alphabetic,
                              children: [
                                Text(
                                  widget.product.price.toStringAsFixed(0),
                                  style: const TextStyle(
                                    color: AppColors.gold,
                                    fontSize: 26,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                const SizedBox(width: 4),
                                const Text(
                                  'MAD',
                                  style: TextStyle(
                                    color: AppColors.goldLight,
                                    fontSize: 13,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),

                        // Quantity counter
                        Container(
                          decoration: BoxDecoration(
                            color: Colors.black38,
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: AppColors.cardBorder),
                          ),
                          child: Row(
                            children: [
                              IconButton(
                                icon: const Icon(Icons.remove,
                                    size: 18, color: AppColors.textPrimary),
                                onPressed: _quantity > 1
                                    ? () => setState(() => _quantity--)
                                    : null,
                              ),
                              Text(
                                '$_quantity',
                                style: const TextStyle(
                                  color: AppColors.gold,
                                  fontWeight: FontWeight.bold,
                                  fontSize: 16,
                                ),
                              ),
                              IconButton(
                                icon: const Icon(Icons.add,
                                    size: 18, color: AppColors.textPrimary),
                                onPressed: () => setState(() => _quantity++),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 20),

                  // Description
                  const Text(
                    'Description / الوصف',
                    style: TextStyle(
                      color: AppColors.gold,
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    widget.product.displayDescription.isNotEmpty
                        ? widget.product.displayDescription
                        : 'منتج عالي الجودة متوفر حصرياً في بوتيك بيدان أونلاين.',
                    style: const TextStyle(
                      color: AppColors.textSecondary,
                      fontSize: 14,
                      height: 1.6,
                    ),
                  ),
                  const SizedBox(height: 24),

                  // Online Delivery Shortcut
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppColors.card,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: AppColors.cardBorder),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.local_shipping_outlined,
                            color: AppColors.gold, size: 28),
                        const SizedBox(width: 12),
                        const Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'بوتيك بيدان • متجر إلكتروني 100%',
                                style: TextStyle(
                                    color: AppColors.textPrimary,
                                    fontWeight: FontWeight.bold,
                                    fontSize: 13),
                              ),
                              Text(
                                'توصيل سريع لجميع مدن المغرب والدفع عند الاستلام',
                                style: TextStyle(
                                    color: AppColors.textMuted, fontSize: 11),
                              ),
                            ],
                          ),
                        ),
                        TextButton(
                          onPressed: () => WhatsAppService.openWhatsApp(),
                          child: const Text('واتساب 💬',
                              style: TextStyle(
                                  color: AppColors.gold, fontSize: 12)),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Trust guarantees
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppColors.card,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: AppColors.cardBorder),
                    ),
                    child: const Column(
                      children: [
                        _TrustItem(
                          icon: Icons.local_shipping_outlined,
                          title: 'Livraison Rapide / توصيل سريع',
                          subtitle: 'توصيل لجميع مدن المغرب حتى باب الدار',
                        ),
                        Divider(color: Colors.white10),
                        _TrustItem(
                          icon: Icons.payments_outlined,
                          title: 'Paiement à la livraison / الدفع عند الإستلام',
                          subtitle: 'ما تخلص حتى توصلك السلعة وتشوفها',
                        ),
                        Divider(color: Colors.white10),
                        _TrustItem(
                          icon: Icons.verified_outlined,
                          title: 'Qualité Garantie / جودة ممتازة',
                          subtitle: 'بوتيك بيدان - متجر إلكتروني 100% بالمغرب',
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(
                      height: 110), // Spacing for bottom floating bar
                ],
              ),
            ),
          ),
        ],
      ),

      // Bottom Sticky Actions
      bottomSheet: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: BoxDecoration(
          color: AppColors.surface,
          border: const Border(top: BorderSide(color: AppColors.cardBorder)),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.6),
              blurRadius: 10,
              offset: const Offset(0, -4),
            ),
          ],
        ),
        child: SafeArea(
          child: Row(
            children: [
              // WhatsApp Quick Order Button
              Expanded(
                flex: 2,
                child: ElevatedButton.icon(
                  onPressed: () => WhatsAppService.orderProductViaWhatsApp(
                    product: widget.product,
                    quantity: _quantity,
                  ),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.whatsapp,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12)),
                  ),
                  icon: const FaIcon(FontAwesomeIcons.whatsapp, size: 18),
                  label: const Text(
                    'واتساب',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                  ),
                ),
              ),
              const SizedBox(width: 10),

              // In-app Order Button or Stock Alert Button
              Expanded(
                flex: 3,
                child: widget.product.inStock
                    ? GoldButton(
                        text:
                            'طلب الآن (${(widget.product.price * _quantity).toStringAsFixed(0)} MAD)',
                        icon: Icons.shopping_bag_outlined,
                        onPressed: () =>
                            OrderBottomSheet.show(context, widget.product),
                      )
                    : ElevatedButton.icon(
                        onPressed: () => _showStockAlertModal(context),
                        style: ElevatedButton.styleFrom(
                          backgroundColor:
                              AppColors.gold.withValues(alpha: 0.15),
                          foregroundColor: AppColors.gold,
                          side: const BorderSide(color: AppColors.gold),
                          padding: const EdgeInsets.symmetric(vertical: 14),
                          shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12)),
                        ),
                        icon: const Icon(Icons.notifications_active_outlined,
                            size: 18),
                        label: const Text(
                          'خبّرني منين يرجع 🔔',
                          style: TextStyle(
                              fontWeight: FontWeight.bold,
                              fontSize: 13,
                              fontFamily: 'Cairo'),
                        ),
                      ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _showStockAlertModal(BuildContext context) {
    final phoneController = TextEditingController();
    bool isSubmitting = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setModalState) {
          return Container(
            padding: EdgeInsets.only(
              bottom: MediaQuery.of(context).viewInsets.bottom + 20,
              top: 24,
              left: 20,
              right: 20,
            ),
            decoration: const BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
              border:
                  Border(top: BorderSide(color: AppColors.gold, width: 1.5)),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Center(
                  child: Container(
                    width: 40,
                    height: 4,
                    decoration: BoxDecoration(
                      color: Colors.white24,
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                ),
                const SizedBox(height: 18),
                const Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      'تنبيه رجوع السلعة للمخزون 🔔',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        fontFamily: 'Cairo',
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  'هاد الموديل (${(widget.product.nameAr != null && widget.product.nameAr!.isNotEmpty) ? widget.product.nameAr! : widget.product.name}) سالا دابا من المحل. كتبي رقم هاتفك وغادي نخبروك أول ما يرجع متوفر فالمخزون ✨',
                  style: const TextStyle(
                    color: Colors.white70,
                    fontSize: 12,
                    fontFamily: 'Cairo',
                    height: 1.5,
                  ),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 18),
                TextField(
                  controller: phoneController,
                  keyboardType: TextInputType.phone,
                  textDirection: TextDirection.ltr,
                  textAlign: TextAlign.left,
                  style: const TextStyle(color: Colors.white, fontSize: 14),
                  decoration: InputDecoration(
                    hintText: '0612345678',
                    hintStyle: const TextStyle(color: Colors.white30),
                    prefixIcon: const Padding(
                      padding: EdgeInsets.symmetric(horizontal: 10),
                      child: Text('🇲🇦 +212',
                          style: TextStyle(
                              color: AppColors.gold,
                              fontWeight: FontWeight.bold)),
                    ),
                    prefixIconConstraints:
                        const BoxConstraints(minWidth: 0, minHeight: 0),
                    filled: true,
                    fillColor: Colors.black.withValues(alpha: 0.4),
                    contentPadding: const EdgeInsets.symmetric(
                        horizontal: 14, vertical: 12),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: BorderSide(
                          color: AppColors.gold.withValues(alpha: 0.3)),
                    ),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: BorderSide(
                          color: AppColors.gold.withValues(alpha: 0.3)),
                    ),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: const BorderSide(color: AppColors.gold),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: isSubmitting
                      ? null
                      : () async {
                          final phone = phoneController.text.trim();
                          if (phone.isEmpty) return;

                          setModalState(() => isSubmitting = true);
                          final pId = int.tryParse(widget.product.id) ?? 1;
                          final res = await ApiService.submitStockAlert(
                            productId: pId,
                            customerPhone: phone,
                          );

                          if (context.mounted) {
                            Navigator.pop(context);
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text(
                                    res['message'] ?? 'تم تسجيل طلبك بنجاح!'),
                                backgroundColor: AppColors.card,
                              ),
                            );
                          }
                        },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.gold,
                    foregroundColor: Colors.black,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14)),
                  ),
                  child: isSubmitting
                      ? const SizedBox(
                          width: 20,
                          height: 20,
                          child: CircularProgressIndicator(
                              strokeWidth: 2, color: Colors.black),
                        )
                      : const Text(
                          'خبّروني ملي يرجع 🔔',
                          style: TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.bold,
                              fontFamily: 'Cairo'),
                        ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  void _openFullscreenGallery(
      BuildContext context, List<String> images, int initialIndex) {
    Navigator.of(context).push(
      MaterialPageRoute(
        fullscreenDialog: true,
        builder: (_) => _FullscreenGalleryView(
          images: images,
          initialIndex: initialIndex,
          productTitle: widget.product.displayName,
        ),
      ),
    );
  }
}

class _FullscreenGalleryView extends StatefulWidget {
  final List<String> images;
  final int initialIndex;
  final String productTitle;

  const _FullscreenGalleryView({
    required this.images,
    required this.initialIndex,
    required this.productTitle,
  });

  @override
  State<_FullscreenGalleryView> createState() => _FullscreenGalleryViewState();
}

class _FullscreenGalleryViewState extends State<_FullscreenGalleryView> {
  late final PageController _controller;
  late int _currentIdx;

  @override
  void initState() {
    super.initState();
    _currentIdx = widget.initialIndex;
    _controller = PageController(initialPage: widget.initialIndex);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
        title: Text(
          '${widget.productTitle} (${_currentIdx + 1}/${widget.images.length})',
          style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold),
          overflow: TextOverflow.ellipsis,
        ),
        leading: IconButton(
          icon: const Icon(Icons.close, color: Colors.white),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: Column(
        children: [
          Expanded(
            child: PageView.builder(
              controller: _controller,
              itemCount: widget.images.length,
              onPageChanged: (idx) => setState(() => _currentIdx = idx),
              itemBuilder: (context, idx) {
                return InteractiveViewer(
                  minScale: 1.0,
                  maxScale: 4.0,
                  child: Center(
                    child: SmartProductImage(
                      imageUrl: widget.images[idx],
                      fit: BoxFit.contain,
                      fallbackIconSize: 64,
                    ),
                  ),
                );
              },
            ),
          ),
          if (widget.images.length > 1)
            SafeArea(
              child: Container(
                height: 76,
                padding: const EdgeInsets.symmetric(vertical: 10),
                color: Colors.black87,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  itemCount: widget.images.length,
                  separatorBuilder: (_, __) => const SizedBox(width: 10),
                  itemBuilder: (context, idx) {
                    final active = idx == _currentIdx;
                    return GestureDetector(
                      onTap: () {
                        setState(() => _currentIdx = idx);
                        _controller.animateToPage(
                          idx,
                          duration: const Duration(milliseconds: 250),
                          curve: Curves.easeOutCubic,
                        );
                      },
                      child: Container(
                        width: 56,
                        height: 56,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(
                            color: active ? AppColors.gold : Colors.white24,
                            width: active ? 2 : 1,
                          ),
                        ),
                        clipBehavior: Clip.antiAlias,
                        child: SmartProductImage(
                          imageUrl: widget.images[idx],
                          fit: BoxFit.cover,
                          memCacheHeight: 150,
                          fallbackIconSize: 20,
                        ),
                      ),
                    );
                  },
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _TrustItem extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;

  const _TrustItem(
      {required this.icon, required this.title, required this.subtitle});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          Icon(icon, color: AppColors.gold, size: 22),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                      color: AppColors.textPrimary,
                      fontWeight: FontWeight.bold,
                      fontSize: 13),
                ),
                Text(
                  subtitle,
                  style:
                      const TextStyle(color: AppColors.textMuted, fontSize: 11),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
