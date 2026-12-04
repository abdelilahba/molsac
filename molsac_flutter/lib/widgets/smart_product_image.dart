import 'dart:convert';
import 'dart:typed_data';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:shimmer/shimmer.dart';
import '../core/constants/colors.dart';
import '../services/api_service.dart';

class SmartProductImage extends StatelessWidget {
  final String imageUrl;
  final BoxFit fit;
  final int? memCacheHeight;
  final double? width;
  final double? height;
  final double fallbackIconSize;

  const SmartProductImage({
    super.key,
    required this.imageUrl,
    this.fit = BoxFit.cover,
    this.memCacheHeight,
    this.width,
    this.height,
    this.fallbackIconSize = 36,
  });

  Uint8List? _decodeDataUri(String uri) {
    try {
      final commaIndex = uri.indexOf(',');
      if (commaIndex == -1) return null;
      final base64Str = uri.substring(commaIndex + 1);
      return base64Decode(base64Str);
    } catch (_) {
      return null;
    }
  }

  Widget _buildFallback() {
    return Container(
      width: width,
      height: height,
      color: Colors.grey[900],
      child: Center(
        child: Icon(
          Icons.shopping_bag_outlined,
          color: AppColors.gold,
          size: fallbackIconSize,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (imageUrl.startsWith('data:image')) {
      final bytes = _decodeDataUri(imageUrl);
      if (bytes != null) {
        return Image.memory(
          bytes,
          fit: fit,
          width: width,
          height: height,
          errorBuilder: (_, __, ___) => _buildFallback(),
        );
      }
      return _buildFallback();
    }

    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return CachedNetworkImage(
        imageUrl: imageUrl,
        fit: fit,
        width: width,
        height: height,
        memCacheHeight: memCacheHeight,
        placeholder: (context, url) => Shimmer.fromColors(
          baseColor: const Color(0xFF1E1916),
          highlightColor: const Color(0xFF2C241F),
          child: Container(color: Colors.black, width: width, height: height),
        ),
        errorWidget: (context, url, error) => _buildFallback(),
      );
    }

    if (imageUrl == '/images/logo.png' || imageUrl == '/images/logo-bidan.png') {
      return Image.asset(
        'assets/images/logo.png',
        fit: fit,
        width: width,
        height: height,
        errorBuilder: (_, __, ___) => _buildFallback(),
      );
    }

    if (imageUrl.startsWith('/')) {
      final fullUrl = '${ApiService.baseUrl}$imageUrl';
      return CachedNetworkImage(
        imageUrl: fullUrl,
        fit: fit,
        width: width,
        height: height,
        memCacheHeight: memCacheHeight,
        placeholder: (context, url) => Shimmer.fromColors(
          baseColor: const Color(0xFF1E1916),
          highlightColor: const Color(0xFF2C241F),
          child: Container(color: Colors.black, width: width, height: height),
        ),
        errorWidget: (context, url, error) => _buildFallback(),
      );
    }

    return _buildFallback();
  }
}
