import 'package:flutter/material.dart';
import '../models/product.dart';
import '../services/api_service.dart';

enum ProductSortOption {
  featured,
  newest,
  priceLowToHigh,
  priceHighToLow,
}

class ProductProvider with ChangeNotifier {
  List<Product> _allProducts = [];
  List<Product> _filteredProducts = [];
  final Set<String> _favoriteIds = {};

  bool _isLoading = false;
  String? _errorMessage;
  String _selectedCategory = 'ALL';
  String _searchQuery = '';
  ProductSortOption _sortOption = ProductSortOption.featured;
  bool _onlyInStock = false;

  List<Product> get products => _filteredProducts;
  List<Product> get allProducts => _allProducts;
  List<Product> get featuredProducts => _allProducts.where((p) => p.featured).toList();
  List<Product> get favoriteProducts => _allProducts.where((p) => _favoriteIds.contains(p.id)).toList();
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  String get selectedCategory => _selectedCategory;
  String get searchQuery => _searchQuery;
  ProductSortOption get sortOption => _sortOption;
  bool get onlyInStock => _onlyInStock;

  // Category counts
  int getCountForCategory(String categoryKey) {
    if (categoryKey == 'ALL') return _allProducts.length;
    return _allProducts.where((p) => p.category.toUpperCase() == categoryKey.toUpperCase()).length;
  }

  bool isFavorite(String id) => _favoriteIds.contains(id);

  void toggleFavorite(String id) {
    if (_favoriteIds.contains(id)) {
      _favoriteIds.remove(id);
    } else {
      _favoriteIds.add(id);
    }
    notifyListeners();
  }

  Future<void> loadProducts({bool refresh = false}) async {
    if (_isLoading && !refresh) return;

    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      _allProducts = await ApiService.fetchProducts();
      _applyFilters();
    } catch (e) {
      _errorMessage = 'Impossible de charger les produits. Affichage du catalogue vitrine.';
      _allProducts = Product.showcaseFallbackList;
      _applyFilters();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  void setCategory(String category) {
    _selectedCategory = category;
    _applyFilters();
    notifyListeners();
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    _applyFilters();
    notifyListeners();
  }

  void setSortOption(ProductSortOption option) {
    _sortOption = option;
    _applyFilters();
    notifyListeners();
  }

  void toggleOnlyInStock() {
    _onlyInStock = !_onlyInStock;
    _applyFilters();
    notifyListeners();
  }

  void _applyFilters() {
    List<Product> list = _allProducts.where((product) {
      final matchesCategory = _selectedCategory == 'ALL' ||
          product.category.toUpperCase() == _selectedCategory.toUpperCase();

      final matchesStock = !_onlyInStock || product.inStock;

      final query = _searchQuery.toLowerCase().trim();
      final matchesSearch = query.isEmpty ||
          product.name.toLowerCase().contains(query) ||
          (product.nameAr != null && product.nameAr!.contains(query)) ||
          (product.description != null && product.description!.toLowerCase().contains(query)) ||
          (product.descriptionAr != null && product.descriptionAr!.contains(query));

      return matchesCategory && matchesStock && matchesSearch;
    }).toList();

    // Sorting
    switch (_sortOption) {
      case ProductSortOption.priceLowToHigh:
        list.sort((a, b) => a.price.compareTo(b.price));
        break;
      case ProductSortOption.priceHighToLow:
        list.sort((a, b) => b.price.compareTo(a.price));
        break;
      case ProductSortOption.newest:
        list.sort((a, b) {
          if (a.createdAt == null && b.createdAt == null) return 0;
          if (a.createdAt == null) return 1;
          if (b.createdAt == null) return -1;
          return b.createdAt!.compareTo(a.createdAt!);
        });
        break;
      case ProductSortOption.featured:
        list.sort((a, b) {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return 0;
        });
        break;
    }

    _filteredProducts = list;
  }
}
