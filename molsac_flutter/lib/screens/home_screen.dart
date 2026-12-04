import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:provider/provider.dart';
import '../core/constants/colors.dart';
import '../core/constants/strings.dart';
import '../providers/product_provider.dart';
import '../services/whatsapp_service.dart';
import '../widgets/product_card.dart';
import '../widgets/product_card_skeleton.dart';
import '../widgets/flash_promo_banner.dart';
import '../widgets/smart_product_image.dart';
import '../models/flash_promo.dart';
import '../services/api_service.dart';
import 'product_detail_screen.dart';
import 'order_tracking_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final TextEditingController _searchCtrl = TextEditingController();
  final PageController _featuredPageCtrl =
      PageController(viewportFraction: 0.92);
  final ScrollController _scrollCtrl = ScrollController();
  bool _showScrollToTop = false;
  List<FlashPromo> _promos = [];

  @override
  void initState() {
    super.initState();
    _scrollCtrl.addListener(() {
      if (_scrollCtrl.offset > 400 && !_showScrollToTop) {
        setState(() => _showScrollToTop = true);
      } else if (_scrollCtrl.offset <= 400 && _showScrollToTop) {
        setState(() => _showScrollToTop = false);
      }
    });

    WidgetsBinding.instance.addPostFrameCallback((_) {
      Provider.of<ProductProvider>(context, listen: false).loadProducts();
      _loadPromos();
    });
  }

  Future<void> _loadPromos() async {
    try {
      final promos = await ApiService.fetchActivePromos();
      if (mounted) {
        setState(() => _promos = promos);
      }
    } catch (_) {}
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    _featuredPageCtrl.dispose();
    _scrollCtrl.dispose();
    super.dispose();
  }

  void _scrollToTop() {
    _scrollCtrl.animateTo(
      0,
      duration: const Duration(milliseconds: 400),
      curve: Curves.easeOutCubic,
    );
  }

  void _showSortModal(BuildContext context) {
    final provider = Provider.of<ProductProvider>(context, listen: false);

    showModalBottomSheet(
      context: context,
      backgroundColor: AppColors.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
        side: BorderSide(color: AppColors.gold, width: 1),
      ),
      builder: (ctx) {
        return SafeArea(
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 20, horizontal: 16),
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
                const SizedBox(height: 16),
                const Text(
                  'Trier les produits / ترتيب المنتجات',
                  style: TextStyle(
                    color: AppColors.gold,
                    fontWeight: FontWeight.bold,
                    fontSize: 16,
                  ),
                ),
                const SizedBox(height: 12),
                _buildSortTile(
                  title: 'المميزة أولاً (Sélection VIP)',
                  option: ProductSortOption.featured,
                  current: provider.sortOption,
                  onSelect: () {
                    provider.setSortOption(ProductSortOption.featured);
                    Navigator.pop(ctx);
                  },
                ),
                _buildSortTile(
                  title: 'الأحدث أولاً (Nouveautés)',
                  option: ProductSortOption.newest,
                  current: provider.sortOption,
                  onSelect: () {
                    provider.setSortOption(ProductSortOption.newest);
                    Navigator.pop(ctx);
                  },
                ),
                _buildSortTile(
                  title: 'الثمن: من الأقل للأعلى (Prix croissant)',
                  option: ProductSortOption.priceLowToHigh,
                  current: provider.sortOption,
                  onSelect: () {
                    provider.setSortOption(ProductSortOption.priceLowToHigh);
                    Navigator.pop(ctx);
                  },
                ),
                _buildSortTile(
                  title: 'الثمن: من الأعلى للأقل (Prix décroissant)',
                  option: ProductSortOption.priceHighToLow,
                  current: provider.sortOption,
                  onSelect: () {
                    provider.setSortOption(ProductSortOption.priceHighToLow);
                    Navigator.pop(ctx);
                  },
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildSortTile({
    required String title,
    required ProductSortOption option,
    required ProductSortOption current,
    required VoidCallback onSelect,
  }) {
    final isSelected = option == current;
    return ListTile(
      onTap: onSelect,
      leading: Icon(
        isSelected ? Icons.radio_button_checked : Icons.radio_button_off,
        color: isSelected ? AppColors.gold : AppColors.textMuted,
      ),
      title: Text(
        title,
        style: TextStyle(
          color: isSelected ? AppColors.textPrimary : AppColors.textSecondary,
          fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final provider = Provider.of<ProductProvider>(context);

    return Scaffold(
      backgroundColor: AppColors.background,
      floatingActionButton: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          // Scroll to top button
          if (_showScrollToTop) ...[
            FloatingActionButton.small(
              heroTag: 'scroll_top',
              backgroundColor: AppColors.card,
              foregroundColor: AppColors.gold,
              elevation: 4,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
                side: const BorderSide(color: AppColors.cardBorder),
              ),
              onPressed: _scrollToTop,
              child: const Icon(Icons.arrow_upward, size: 18),
            ),
            const SizedBox(height: 10),
          ],

          // Floating WhatsApp button
          FloatingActionButton.extended(
            heroTag: 'whatsapp_fab',
            backgroundColor: AppColors.whatsapp,
            foregroundColor: Colors.white,
            elevation: 6,
            icon: const FaIcon(FontAwesomeIcons.whatsapp, size: 20),
            label: const Text(
              'واتساب المحل',
              style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
            ),
            onPressed: () => WhatsAppService.openWhatsApp(),
          ),
        ],
      ),
      body: RefreshIndicator(
        color: AppColors.gold,
        backgroundColor: AppColors.card,
        onRefresh: () async {
          await Future.wait([
            provider.loadProducts(refresh: true),
            _loadPromos(),
          ]);
        },
        child: CustomScrollView(
          controller: _scrollCtrl,
          physics: const AlwaysScrollableScrollPhysics(),
          slivers: [
            // Luxury Custom App Bar
            SliverAppBar(
              floating: true,
              pinned: true,
              backgroundColor: AppColors.background.withValues(alpha: 0.95),
              elevation: 0,
              expandedHeight: 125,
              flexibleSpace: FlexibleSpaceBar(
                background: Container(
                  decoration: const BoxDecoration(
                    gradient: LinearGradient(
                      colors: [Color(0xFF221A16), Color(0xFF0D0A08)],
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                    ),
                  ),
                  child: SafeArea(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 16, vertical: 8),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          // Store Logo & Tagline
                          Row(
                            children: [
                              Container(
                                width: 44,
                                height: 44,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  border: Border.all(
                                      color: AppColors.gold, width: 1.5),
                                  color: Colors.black38,
                                  boxShadow: [
                                    BoxShadow(
                                      color:
                                          AppColors.gold.withValues(alpha: 0.2),
                                      blurRadius: 8,
                                    ),
                                  ],
                                ),
                                padding: const EdgeInsets.all(3),
                                child: ClipOval(
                                  child: Image.asset(
                                    'assets/images/logo.png',
                                    fit: BoxFit.cover,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 10),
                              const Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    AppStrings.appNameAr,
                                    style: TextStyle(
                                      color: AppColors.gold,
                                      fontSize: 22,
                                      fontWeight: FontWeight.bold,
                                      letterSpacing: 0.5,
                                    ),
                                  ),
                                  Text(
                                    'BOUTIQUE BIDAN • MAROC',
                                    style: TextStyle(
                                      color: AppColors.goldLight,
                                      fontSize: 10,
                                      fontWeight: FontWeight.w400,
                                      letterSpacing: 1.5,
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),

                          // Header Actions (Call & Order Tracking)
                          Row(
                            children: [
                              IconButton(
                                icon: const Icon(Icons.local_shipping_outlined,
                                    color: AppColors.gold, size: 22),
                                tooltip: 'تتبع الطلبية',
                                onPressed: () {
                                  Navigator.push(
                                    context,
                                    MaterialPageRoute(
                                        builder: (_) =>
                                            const OrderTrackingScreen()),
                                  );
                                },
                              ),
                              IconButton(
                                icon: const Icon(Icons.phone_in_talk,
                                    color: AppColors.gold, size: 22),
                                tooltip: 'Appeler',
                                onPressed: () =>
                                    WhatsAppService.makePhoneCall(),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
              bottom: PreferredSize(
                preferredSize: const Size.fromHeight(60),
                child: Padding(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  child: Row(
                    children: [
                      // Search bar
                      Expanded(
                        child: Container(
                          height: 44,
                          decoration: BoxDecoration(
                            color: AppColors.card,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: AppColors.cardBorder),
                          ),
                          child: TextField(
                            controller: _searchCtrl,
                            style: const TextStyle(
                                color: AppColors.textPrimary, fontSize: 14),
                            onChanged: (val) => provider.setSearchQuery(val),
                            decoration: InputDecoration(
                              hintText:
                                  'Rechercher un sac, chaussures... / بحث',
                              hintStyle: const TextStyle(
                                  color: AppColors.textMuted, fontSize: 13),
                              prefixIcon: const Icon(Icons.search,
                                  color: AppColors.gold, size: 20),
                              suffixIcon: _searchCtrl.text.isNotEmpty
                                  ? IconButton(
                                      icon: const Icon(Icons.clear,
                                          color: AppColors.textMuted, size: 18),
                                      onPressed: () {
                                        _searchCtrl.clear();
                                        provider.setSearchQuery('');
                                      },
                                    )
                                  : null,
                              border: InputBorder.none,
                              contentPadding:
                                  const EdgeInsets.symmetric(vertical: 10),
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),

                      // Sort Filter Button
                      Container(
                        height: 44,
                        decoration: BoxDecoration(
                          color: AppColors.card,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.cardBorder),
                        ),
                        child: IconButton(
                          icon: const Icon(Icons.tune,
                              color: AppColors.gold, size: 20),
                          tooltip: 'Trier / تصفية',
                          onPressed: () => _showSortModal(context),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),

            // Flash Promo Banner
            if (_promos.isNotEmpty && provider.searchQuery.isEmpty)
              SliverToBoxAdapter(
                child: FlashPromoBanner(promos: _promos),
              ),

            // Featured Hero Carousel (Showcase VIP items)
            if (provider.featuredProducts.isNotEmpty &&
                provider.searchQuery.isEmpty)
              SliverToBoxAdapter(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Padding(
                      padding: EdgeInsets.fromLTRB(16, 12, 16, 8),
                      child: Row(
                        children: [
                          Icon(Icons.auto_awesome,
                              color: AppColors.gold, size: 18),
                          SizedBox(width: 8),
                          Text(
                            'المجموعة المميزة / Sélection VIP',
                            style: TextStyle(
                              color: AppColors.gold,
                              fontWeight: FontWeight.bold,
                              fontSize: 15,
                            ),
                          ),
                        ],
                      ),
                    ),
                    SizedBox(
                      height: 150,
                      child: PageView.builder(
                        controller: _featuredPageCtrl,
                        itemCount: provider.featuredProducts.length,
                        itemBuilder: (context, idx) {
                          final p = provider.featuredProducts[idx];
                          return GestureDetector(
                            onTap: () {
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                    builder: (_) =>
                                        ProductDetailScreen(product: p)),
                              );
                            },
                            child: Container(
                              margin: const EdgeInsets.symmetric(horizontal: 4),
                              decoration: BoxDecoration(
                                borderRadius: BorderRadius.circular(16),
                                border: Border.all(
                                    color:
                                        AppColors.gold.withValues(alpha: 0.4)),
                              ),
                              clipBehavior: Clip.antiAlias,
                              child: Stack(
                                fit: StackFit.expand,
                                children: [
                                  SmartProductImage(
                                    imageUrl: p.primaryImage,
                                    fit: BoxFit.cover,
                                    memCacheHeight: 450,
                                  ),
                                  Container(
                                    decoration: BoxDecoration(
                                      gradient: LinearGradient(
                                        colors: [
                                          Colors.black.withValues(alpha: 0.8),
                                          Colors.transparent,
                                          Colors.black.withValues(alpha: 0.85),
                                        ],
                                        begin: Alignment.bottomCenter,
                                        end: Alignment.topCenter,
                                      ),
                                    ),
                                    padding: const EdgeInsets.all(14),
                                    child: Column(
                                      mainAxisAlignment: MainAxisAlignment.end,
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          p.displayName,
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: const TextStyle(
                                            color: Colors.white,
                                            fontWeight: FontWeight.bold,
                                            fontSize: 16,
                                          ),
                                        ),
                                        const SizedBox(height: 2),
                                        Row(
                                          mainAxisAlignment:
                                              MainAxisAlignment.spaceBetween,
                                          children: [
                                            Text(
                                              '${p.price.toStringAsFixed(0)} MAD',
                                              style: const TextStyle(
                                                color: AppColors.gold,
                                                fontWeight: FontWeight.bold,
                                                fontSize: 16,
                                              ),
                                            ),
                                            Container(
                                              padding:
                                                  const EdgeInsets.symmetric(
                                                      horizontal: 8,
                                                      vertical: 3),
                                              decoration: BoxDecoration(
                                                gradient:
                                                    AppColors.goldGradient,
                                                borderRadius:
                                                    BorderRadius.circular(6),
                                              ),
                                              child: Text(
                                                p.images.length > 1
                                                    ? 'اكتشف (${p.images.length} صور) ←'
                                                    : 'اكتشف الآن ←',
                                                style: const TextStyle(
                                                  color: Colors.black,
                                                  fontSize: 11,
                                                  fontWeight: FontWeight.bold,
                                                ),
                                              ),
                                            ),
                                          ],
                                        ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          );
                        },
                      ),
                    ),
                  ],
                ),
              ),

            // Category Selector Pills with Counts
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 12),
                child: SizedBox(
                  height: 42,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    itemCount: AppStrings.categories.length,
                    separatorBuilder: (_, __) => const SizedBox(width: 8),
                    itemBuilder: (context, index) {
                      final key = AppStrings.categories.keys.elementAt(index);
                      final label = AppStrings.categories[key]!;
                      final count = provider.getCountForCategory(key);
                      final isSelected = provider.selectedCategory == key;

                      return GestureDetector(
                        onTap: () => provider.setCategory(key),
                        child: AnimatedContainer(
                          duration: const Duration(milliseconds: 200),
                          padding: const EdgeInsets.symmetric(
                              horizontal: 14, vertical: 8),
                          decoration: BoxDecoration(
                            gradient:
                                isSelected ? AppColors.goldGradient : null,
                            color: isSelected ? null : AppColors.card,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(
                              color: isSelected
                                  ? Colors.transparent
                                  : AppColors.cardBorder,
                            ),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text(
                                label,
                                style: TextStyle(
                                  color: isSelected
                                      ? Colors.black
                                      : AppColors.textSecondary,
                                  fontWeight: isSelected
                                      ? FontWeight.bold
                                      : FontWeight.w500,
                                  fontSize: 12,
                                ),
                              ),
                              if (count > 0) ...[
                                const SizedBox(width: 6),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                      horizontal: 6, vertical: 2),
                                  decoration: BoxDecoration(
                                    color: isSelected
                                        ? Colors.black26
                                        : AppColors.gold
                                            .withValues(alpha: 0.15),
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: Text(
                                    '$count',
                                    style: TextStyle(
                                      color: isSelected
                                          ? Colors.black
                                          : AppColors.gold,
                                      fontSize: 10,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ),
            ),

            // Products Results Header
            SliverToBoxAdapter(
              child: Padding(
                padding:
                    const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      '${provider.products.length} منتجات معروضة',
                      style: const TextStyle(
                          color: AppColors.textMuted, fontSize: 12),
                    ),
                    GestureDetector(
                      onTap: () => provider.toggleOnlyInStock(),
                      child: Row(
                        children: [
                          Icon(
                            provider.onlyInStock
                                ? Icons.check_box
                                : Icons.check_box_outline_blank,
                            size: 16,
                            color: provider.onlyInStock
                                ? AppColors.gold
                                : AppColors.textMuted,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            'المتوفر فقط',
                            style: TextStyle(
                              color: provider.onlyInStock
                                  ? AppColors.gold
                                  : AppColors.textSecondary,
                              fontSize: 12,
                              fontWeight: provider.onlyInStock
                                  ? FontWeight.bold
                                  : FontWeight.normal,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),

            // Product Grid or Shimmer Loading
            if (provider.isLoading && provider.products.isEmpty)
              SliverPadding(
                padding: const EdgeInsets.all(16),
                sliver: SliverGrid(
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                    childAspectRatio: 0.60,
                  ),
                  delegate: SliverChildBuilderDelegate(
                    (context, index) => const ProductCardSkeleton(),
                    childCount: 6,
                  ),
                ),
              )
            else if (provider.products.isEmpty)
              SliverFillRemaining(
                child: Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.inventory_2_outlined,
                          color: AppColors.textMuted, size: 54),
                      const SizedBox(height: 16),
                      const Text(
                        'Aucun produit trouvé / لا توجد منتجات',
                        style: TextStyle(
                            color: AppColors.textSecondary, fontSize: 15),
                      ),
                      const SizedBox(height: 12),
                      ElevatedButton(
                        onPressed: () {
                          _searchCtrl.clear();
                          provider.setSearchQuery('');
                          provider.setCategory('ALL');
                        },
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.gold,
                          foregroundColor: Colors.black,
                        ),
                        child: const Text('Afficher tout / عرض كل السلع'),
                      ),
                    ],
                  ),
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.all(16),
                sliver: SliverGrid(
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                    childAspectRatio: 0.60,
                  ),
                  delegate: SliverChildBuilderDelegate(
                    (context, index) {
                      final product = provider.products[index];
                      return ProductCard(
                        product: product,
                        onTap: () {
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) =>
                                  ProductDetailScreen(product: product),
                            ),
                          );
                        },
                      );
                    },
                    childCount: provider.products.length,
                  ),
                ),
              ),

            // Spacing for floating action button
            const SliverToBoxAdapter(
              child: SizedBox(height: 80),
            ),
          ],
        ),
      ),
    );
  }
}
