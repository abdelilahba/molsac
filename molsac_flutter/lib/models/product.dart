import 'dart:convert';

class Product {
  final String id;
  final String name;
  final String? nameAr;
  final String category;
  final double price;
  final String? description;
  final String? descriptionAr;
  final List<String> images;
  final bool inStock;
  final bool featured;
  final DateTime? createdAt;

  Product({
    required this.id,
    required this.name,
    this.nameAr,
    required this.category,
    required this.price,
    this.description,
    this.descriptionAr,
    required this.images,
    this.inStock = true,
    this.featured = false,
    this.createdAt,
  });

  String get displayName => (nameAr != null && nameAr!.trim().isNotEmpty) ? nameAr! : name;
  String get displayDescription =>
      (descriptionAr != null && descriptionAr!.trim().isNotEmpty) ? descriptionAr! : (description ?? '');

  String get primaryImage {
    if (images.isNotEmpty && images.first.isNotEmpty) {
      return images.first;
    }
    return 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=80';
  }

  factory Product.fromJson(Map<String, dynamic> json) {
    List<String> parsedImages = [];
    final rawImages = json['images'];

    if (rawImages != null) {
      if (rawImages is List) {
        parsedImages = rawImages.map((e) => e.toString()).where((e) => e.isNotEmpty).toList();
      } else if (rawImages is String) {
        final trimmed = rawImages.trim();
        if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
          try {
            final decoded = jsonDecode(trimmed);
            if (decoded is List) {
              parsedImages = decoded.map((e) => e.toString()).where((e) => e.isNotEmpty).toList();
            }
          } catch (_) {
            if (trimmed.length > 2) parsedImages = [trimmed];
          }
        } else if (trimmed.isNotEmpty) {
          parsedImages = [trimmed];
        }
      }
    }

    return Product(
      id: json['id']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      nameAr: json['nameAr']?.toString(),
      category: (json['category']?.toString() ?? 'SAC').toUpperCase(),
      price: (json['price'] is num) ? (json['price'] as num).toDouble() : 0.0,
      description: json['description']?.toString(),
      descriptionAr: json['descriptionAr']?.toString(),
      images: parsedImages,
      inStock: json['inStock'] == true || json['inStock'] == 1 || json['inStock'] == 'true',
      featured: json['featured'] == true || json['featured'] == 1 || json['featured'] == 'true',
      createdAt: json['createdAt'] != null ? DateTime.tryParse(json['createdAt'].toString()) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'nameAr': nameAr,
      'category': category,
      'price': price,
      'description': description,
      'descriptionAr': descriptionAr,
      'images': images,
      'inStock': inStock,
      'featured': featured,
      'createdAt': createdAt?.toIso8601String(),
    };
  }

  // Showcase fallback catalogue matching the exact database items
  static List<Product> get showcaseFallbackList => [
        Product(
          id: '1',
          name: 'Sac à Main Cuir Chic',
          nameAr: 'حقيبة يد جلدية فاخرة',
          category: 'SAC',
          price: 280,
          description: 'Sac à main en cuir finition soignée avec bandoulière réglable et fermoirs dorés.',
          descriptionAr: 'حقيبة يد راقية مصنوعة من جلد عالي الجودة مع تفاصيل ذهبية أنيقة وحزام قابل للتعديل.',
          images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=80'],
          featured: true,
          inStock: true,
        ),
        Product(
          id: '2',
          name: 'Cabas Élégance Quotidienne',
          nameAr: 'حقيبة تسوق عصرية وأنيقة',
          category: 'SAC',
          price: 240,
          description: 'Grand cabas spacieux et résistant, parfait pour vos journées chargées.',
          descriptionAr: 'حقيبة كتف واسعة وعملية تناسب العمل والتسوق اليومي بتصميم جذاب.',
          images: ['https://images.unsplash.com/photo-1591561954557-26941169b49e?w=800&auto=format&fit=crop&q=80'],
          featured: false,
          inStock: true,
        ),
        Product(
          id: '3',
          name: 'Pochette de Soirée Métallisée',
          nameAr: 'حقيبة سهرات ومناسبات راقية',
          category: 'SAC',
          price: 190,
          description: 'Pochette raffinée avec chaîne dorée détachable. La touche glamour pour vos fêtes.',
          descriptionAr: 'حقيبة يد صغيرة للمناسبات والأعراس مع سلسلة ذهبية أنيقة ولمسة لامعة مميزة.',
          images: ['https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&auto=format&fit=crop&q=80'],
          featured: true,
          inStock: true,
        ),
        Product(
          id: '4',
          name: 'Escarpins Stiletto Dorés',
          nameAr: 'حذاء نسائي أنيق بكعب عالي ذهبي',
          category: 'CHAUSSURE',
          price: 340,
          description: 'Escarpins à talons hauts design luxueux et confortables, parfaits pour sublimer vos soirées.',
          descriptionAr: 'حذاء سهرة أنيق ومريح ذو كعب عالٍ بتصميم راقٍ يناسب القفطان وفساتين الحفلات.',
          images: ['https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&auto=format&fit=crop&q=80'],
          featured: true,
          inStock: true,
        ),
        Product(
          id: '5',
          name: 'Sneakers Mode Blanches & Or',
          nameAr: 'حذاء رياضي عصري أبيض وذهبي',
          category: 'CHAUSSURE',
          price: 290,
          description: 'Sneakers modernes au look urbain et semelle amortissante. Élégance décontractée.',
          descriptionAr: 'سنيكرز عصري ومريح بنعل ممتص للصدمات ولمسات ذهبية رقيقة تناسب جميع الإطلالات.',
          images: ['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80'],
          featured: true,
          inStock: true,
        ),
        Product(
          id: '6',
          name: 'Sandales Élégantes à Talons Bloc',
          nameAr: 'صندل صيفي أنيق بكعب مريح',
          category: 'CHAUSSURE',
          price: 220,
          description: 'Sandales ouvertes à lanières fines et talon bloc stable pour un maintien parfait.',
          descriptionAr: 'صندل صيفي ناعم بسيور أنيقة وكعب مربع مريح يمنحك ثباتاً وأناقة طوال اليوم.',
          images: ['https://images.unsplash.com/photo-1562273138-f46be4ebdf33?w=800&auto=format&fit=crop&q=80'],
          featured: false,
          inStock: true,
        ),
        Product(
          id: '7',
          name: 'Parure Collier & Boucles Dorée',
          nameAr: 'طقم عقد وأقراط راقي مطلي بالذهب',
          category: 'ACCESSOIRE',
          price: 170,
          description: 'Ensemble bijoux raffiné inspiré de la haute joaillerie. Brillance exceptionnelle.',
          descriptionAr: 'طقم إكسسوارات ملكي يشمل عقداً وأقراطاً بتصميم فاخر ولمعان جذاب يدوم طويلاً.',
          images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80'],
          featured: true,
          inStock: true,
        ),
        Product(
          id: '8',
          name: 'Portefeuille Cuir Multi-rangements',
          nameAr: 'محفظة نسائية فاخرة بجيوب متعددة',
          category: 'ACCESSOIRE',
          price: 130,
          description: 'Portefeuille compact et élégant avec compartiments pour cartes, billets et monnaie.',
          descriptionAr: 'محفظة جلدية أنيقة وعملية تتسع للبطاقات والنقود بتشطيب عالي الدقة.',
          images: ['https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80'],
          featured: false,
          inStock: true,
        ),
      ];
}
