import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../core/constants/strings.dart';
import '../models/product.dart';
import '../models/order.dart';
import '../models/flash_promo.dart';

class ApiService {
  static String get baseUrl {
    if (kIsWeb) return AppStrings.defaultBaseUrl;
    if (Platform.isAndroid) return AppStrings.defaultAndroidEmulatorUrl;
    return AppStrings.defaultBaseUrl;
  }

  // Fetch all products from Next.js /api/products (matches showcase site)
  static Future<List<Product>> fetchProducts({String? category}) async {
    try {
      final uri = Uri.parse('$baseUrl/api/products');
      debugPrint('Fetching products from: $uri');

      final response = await http.get(uri).timeout(const Duration(seconds: 6));

      if (response.statusCode == 200) {
        final dynamic decoded = jsonDecode(response.body);
        List<dynamic> list = [];

        if (decoded is Map) {
          if (decoded['data'] is List) {
            list = decoded['data'];
          } else if (decoded['products'] is List) {
            list = decoded['products'];
          }
        } else if (decoded is List) {
          list = decoded;
        }

        List<Product> products = list.map((item) => Product.fromJson(item as Map<String, dynamic>)).toList();

        if (products.isEmpty) {
          // If server returned empty, fallback to showcase products
          products = Product.showcaseFallbackList;
        }

        if (category != null && category != 'ALL') {
          products = products.where((p) => p.category.toUpperCase() == category.toUpperCase()).toList();
        }

        return products;
      } else {
        debugPrint('Server returned status ${response.statusCode}, using showcase fallback.');
        return _filterFallback(category);
      }
    } catch (e) {
      debugPrint('Error fetching products ($e), using showcase fallback data.');
      return _filterFallback(category);
    }
  }

  static List<Product> _filterFallback(String? category) {
    if (category == null || category == 'ALL') {
      return Product.showcaseFallbackList;
    }
    return Product.showcaseFallbackList
        .where((p) => p.category.toUpperCase() == category.toUpperCase())
        .toList();
  }

  // Fetch single product by ID
  static Future<Product?> fetchProductById(String id) async {
    try {
      final uri = Uri.parse('$baseUrl/api/products/$id');
      final response = await http.get(uri).timeout(const Duration(seconds: 6));

      if (response.statusCode == 200) {
        final Map<String, dynamic> data = jsonDecode(response.body);
        final item = data['data'] ?? data;
        return Product.fromJson(item as Map<String, dynamic>);
      }
    } catch (e) {
      debugPrint('Error fetching single product $id: $e');
    }

    try {
      return Product.showcaseFallbackList.firstWhere((p) => p.id == id);
    } catch (_) {
      return null;
    }
  }

  // Submit Order to Next.js /api/orders
  static Future<OrderResponse> submitOrder(OrderRequest order) async {
    try {
      final uri = Uri.parse('$baseUrl/api/orders');
      final response = await http.post(
        uri,
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode(order.toJson()),
      ).timeout(const Duration(seconds: 12));

      if (response.statusCode == 200 || response.statusCode == 201) {
        final Map<String, dynamic> data = jsonDecode(response.body);
        return OrderResponse.fromJson(data);
      } else {
        throw Exception('Erreur de commande (${response.statusCode}): ${response.body}');
      }
    } catch (e) {
      debugPrint('Error submitting order: $e');
      rethrow;
    }
  }

  // 1. Track Orders by Phone Number (Visual Timeline)
  static Future<List<OrderResponse>> trackOrdersByPhone(String phone) async {
    try {
      final cleanPhone = phone.trim().replaceAll(' ', '');
      final uri = Uri.parse('$baseUrl/api/orders/track?phone=${Uri.encodeComponent(cleanPhone)}');
      debugPrint('Tracking orders from: $uri');

      final response = await http.get(uri).timeout(const Duration(seconds: 8));

      if (response.statusCode == 200) {
        final Map<String, dynamic> decoded = jsonDecode(response.body);
        if (decoded['success'] == true && decoded['data'] is List) {
          final list = decoded['data'] as List;
          return list.map((item) => OrderResponse.fromJson(item as Map<String, dynamic>)).toList();
        }
      }
      return [];
    } catch (e) {
      debugPrint('Error tracking orders: $e');
      return [];
    }
  }

  // 2. Submit Back-in-Stock Alert
  static Future<Map<String, dynamic>> submitStockAlert({
    required int productId,
    required String customerPhone,
  }) async {
    try {
      final uri = Uri.parse('$baseUrl/api/stock-alerts');
      final response = await http.post(
        uri,
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'productId': productId,
          'customerPhone': customerPhone.trim().replaceAll(' ', ''),
        }),
      ).timeout(const Duration(seconds: 8));

      final Map<String, dynamic> decoded = jsonDecode(response.body);
      return {
        'success': response.statusCode == 200 || response.statusCode == 201,
        'message': decoded['message'] ?? 'تم تسجيل طلبك بنجاح!',
      };
    } catch (e) {
      debugPrint('Error submitting stock alert: $e');
      return {
        'success': false,
        'message': 'تعذر الاتصال بالخادم. يرجى المحاولة لاحقاً.',
      };
    }
  }

  // 3. Fetch Active Flash Promos
  static Future<List<FlashPromo>> fetchActivePromos() async {
    try {
      final uri = Uri.parse('$baseUrl/api/promos');
      final response = await http.get(uri).timeout(const Duration(seconds: 6));

      if (response.statusCode == 200) {
        final Map<String, dynamic> decoded = jsonDecode(response.body);
        if (decoded['success'] == true && decoded['data'] is List) {
          final list = decoded['data'] as List;
          return list.map((item) => FlashPromo.fromJson(item as Map<String, dynamic>)).toList();
        }
      }
      return [];
    } catch (e) {
      debugPrint('Error fetching promos: $e');
      return [];
    }
  }
}
