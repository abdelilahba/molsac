import 'package:url_launcher/url_launcher.dart';
import '../core/constants/strings.dart';
import '../models/product.dart';

class WhatsAppService {
  // Launch direct WhatsApp order for a product (Darija / Arabic & French)
  static Future<bool> orderProductViaWhatsApp({
    required Product product,
    int quantity = 1,
    String? customerName,
    String? customerCity,
  }) async {
    final buffer = StringBuffer();
    buffer.writeln('Salam Mol Sac, bghit ncommandi had l-produit:');
    buffer.writeln('📦 *${product.displayName}*');
    buffer.writeln('💰 Prix: *${product.price.toStringAsFixed(0)} MAD*');
    if (quantity > 1) {
      buffer.writeln('🔢 Quantité: *$quantity*');
      buffer.writeln('💵 Total: *${(product.price * quantity).toStringAsFixed(0)} MAD*');
    }
    if (customerName != null && customerName.isNotEmpty) {
      buffer.writeln('👤 Ism: $customerName');
    }
    if (customerCity != null && customerCity.isNotEmpty) {
      buffer.writeln('📍 Medina / Adresse: $customerCity');
    }
    if (product.images.isNotEmpty) {
      buffer.writeln('🔗 Photo: ${product.images.first}');
    }
    buffer.writeln('Chokran bazaf!');

    return openWhatsApp(buffer.toString());
  }

  // General inquiry WhatsApp
  static Future<bool> openWhatsApp([String? message]) async {
    final text = Uri.encodeComponent(message ?? 'Salam Mol Sac, bghit nsewel 3la chi haja.');
    final url = 'https://wa.me/${AppStrings.whatsappNumber}?text=$text';
    final uri = Uri.parse(url);

    if (await canLaunchUrl(uri)) {
      return await launchUrl(uri, mode: LaunchMode.externalApplication);
    } else {
      return false;
    }
  }

  // Open direct phone call
  static Future<bool> makePhoneCall() async {
    final uri = Uri.parse('tel:${AppStrings.storePhoneRaw}');
    if (await canLaunchUrl(uri)) {
      return await launchUrl(uri);
    }
    return false;
  }

  // Open Instagram profile
  static Future<bool> openInstagram() async {
    final uri = Uri.parse(AppStrings.instagramUrl);
    if (await canLaunchUrl(uri)) {
      return await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
    return false;
  }

  // Open Google Maps GPS navigation
  static Future<bool> openGoogleMaps() async {
    final uri = Uri.parse(AppStrings.googleMapsDirectionsUrl);
    if (await canLaunchUrl(uri)) {
      return await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
    return false;
  }

  // Open Waze GPS navigation
  static Future<bool> openWaze() async {
    final uri = Uri.parse(AppStrings.wazeUrl);
    if (await canLaunchUrl(uri)) {
      return await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
    return false;
  }
}
