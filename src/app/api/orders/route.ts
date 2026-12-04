import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getRequestAdmin } from "@/lib/auth";
import { DEFAULT_PRODUCTS } from "@/data/defaultProducts";

const inMemoryOrders: any[] = [
  {
    id: 1,
    customerName: "Fatima Zahra",
    customerPhone: "0661234567",
    productId: 1,
    quantity: 1,
    status: "PENDING",
    notes: "Livraison demandée sur Casablanca.",
    createdAt: "2026-03-01T11:00:00.000Z",
    product: DEFAULT_PRODUCTS[0],
  },
  {
    id: 2,
    customerName: "Khadija Benali",
    customerPhone: "0612987654",
    productId: 4,
    quantity: 1,
    status: "CONFIRMED",
    notes: "Passage prévu au local n°6 pour récupération.",
    createdAt: "2026-03-01T12:00:00.000Z",
    product: DEFAULT_PRODUCTS[3],
  },
];

// GET /api/orders (Protected - supports optional ?limit=24&offset=0&search=&summary=true)
export async function GET(req: NextRequest) {
  try {
    if (!getRequestAdmin(req)) {
      return NextResponse.json(
        { success: false, error: "Non autorisé. Veuillez vous connecter." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const limitParam = searchParams.get("limit");
    const offsetParam = searchParams.get("offset");
    const pageParam = searchParams.get("page");
    const includeSummary = searchParams.get("summary") === "true";

    const parsedLimit = limitParam ? parseInt(limitParam, 10) : NaN;
    const isPaginated = !isNaN(parsedLimit) && parsedLimit > 0;
    const limit = isPaginated ? Math.min(parsedLimit, 100) : undefined;
    const parsedPage = pageParam ? Math.max(1, parseInt(pageParam, 10) || 1) : 1;
    const parsedOffset = offsetParam ? Math.max(0, parseInt(offsetParam, 10) || 0) : (parsedPage - 1) * (limit || 0);
    const offset = isPaginated ? parsedOffset : 0;

    let orders: any[] = [];
    let totalMatching = 0;
    let summary:
      | {
          total: number;
          PENDING: number;
          CONFIRMED: number;
          SHIPPED: number;
          DELIVERED: number;
          CANCELLED: number;
          deliveredRevenue: number;
        }
      | undefined;
    let dbSuccess = false;

    try {
      const where: any = {};
      if (status && status !== "ALL") {
        where.status = status;
      }
      if (search && search.trim() !== "") {
        const q = search.trim();
        where.OR = [
          { customerName: { contains: q, mode: "insensitive" } },
          { customerPhone: { contains: q } },
          { notes: { contains: q, mode: "insensitive" } },
          { product: { name: { contains: q, mode: "insensitive" } } },
          { product: { nameAr: { contains: q, mode: "insensitive" } } },
        ];
      }

      const includeRelations = {
        product: true,
        trackingSteps: {
          orderBy: {
            createdAt: "asc" as const,
          },
        },
      };

      if (isPaginated) {
        const [rows, count] = await Promise.all([
          prisma.order.findMany({
            where,
            include: includeRelations,
            orderBy: { createdAt: "desc" },
            take: limit,
            skip: offset,
          }),
          prisma.order.count({ where }),
        ]);
        orders = rows;
        totalMatching = count;
      } else {
        orders = await prisma.order.findMany({
          where,
          include: includeRelations,
          orderBy: { createdAt: "desc" },
        });
        totalMatching = orders.length;
      }

      if (includeSummary || isPaginated) {
        const [grouped, deliveredRows] = await Promise.all([
          prisma.order.groupBy({
            by: ["status"],
            _count: { _all: true },
          }),
          prisma.order.findMany({
            where: { status: "DELIVERED" },
            select: {
              quantity: true,
              product: { select: { price: true } },
            },
          }),
        ]);

        const countsByStatus: Record<string, number> = {
          PENDING: 0,
          CONFIRMED: 0,
          SHIPPED: 0,
          DELIVERED: 0,
          CANCELLED: 0,
        };
        let allTotal = 0;
        for (const row of grouped) {
          countsByStatus[row.status] = row._count._all;
          allTotal += row._count._all;
        }
        const deliveredRevenue = deliveredRows.reduce(
          (acc, o) => acc + (o.product?.price || 0) * (o.quantity || 1),
          0
        );

        summary = {
          total: allTotal,
          PENDING: countsByStatus.PENDING,
          CONFIRMED: countsByStatus.CONFIRMED,
          SHIPPED: countsByStatus.SHIPPED,
          DELIVERED: countsByStatus.DELIVERED,
          CANCELLED: countsByStatus.CANCELLED,
          deliveredRevenue,
        };
      }

      dbSuccess = true;
    } catch (dbErr) {
      console.warn("DB orders fetch failed, using fallback memory orders:", dbErr);
    }

    const hasFilter = (status && status !== "ALL") || Boolean(search && search.trim() !== "");

    if (!dbSuccess || (orders.length === 0 && !hasFilter && (!summary || summary.total === 0))) {
      let filtered = [...inMemoryOrders];
      if (status && status !== "ALL") {
        filtered = filtered.filter((o) => o.status === status);
      }
      if (search && search.trim() !== "") {
        const q = search.trim().toLowerCase();
        filtered = filtered.filter(
          (o) =>
            o.customerName.toLowerCase().includes(q) ||
            o.customerPhone.includes(q) ||
            (o.notes && o.notes.toLowerCase().includes(q)) ||
            (o.product?.name && o.product.name.toLowerCase().includes(q))
        );
      }
      totalMatching = filtered.length;
      orders = isPaginated ? filtered.slice(offset, offset + (limit || 24)) : filtered;

      if (includeSummary || isPaginated) {
        summary = {
          total: inMemoryOrders.length,
          PENDING: inMemoryOrders.filter((o) => o.status === "PENDING").length,
          CONFIRMED: inMemoryOrders.filter((o) => o.status === "CONFIRMED").length,
          SHIPPED: inMemoryOrders.filter((o) => o.status === "SHIPPED").length,
          DELIVERED: inMemoryOrders.filter((o) => o.status === "DELIVERED").length,
          CANCELLED: inMemoryOrders.filter((o) => o.status === "CANCELLED").length,
          deliveredRevenue: inMemoryOrders
            .filter((o) => o.status === "DELIVERED")
            .reduce((acc, o) => acc + (o.product?.price || 0) * (o.quantity || 1), 0),
        };
      }
    }

    return NextResponse.json({
      success: true,
      data: orders,
      total: totalMatching,
      ...(isPaginated && {
        limit,
        offset,
        hasMore: offset + orders.length < totalMatching,
      }),
      ...(summary && { summary }),
    });
  } catch (error: any) {
    console.error("Error fetching orders:", error);
    return NextResponse.json({
      success: true,
      data: inMemoryOrders,
      total: inMemoryOrders.length,
    });
  }
}

// POST /api/orders (Public: used by customer from OrderModal)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customerName, customerPhone, productId, quantity = 1, notes } = body;

    if (!customerName || !customerPhone || !productId) {
      return NextResponse.json(
        { success: false, error: "Nom, téléphone et produit requis." },
        { status: 400 }
      );
    }

    const pId = parseInt(String(productId), 10);
    let product: any = null;

    try {
      product = await prisma.product.findUnique({
        where: { id: pId },
      });
    } catch (dbErr) {
      console.warn("DB find product failed for order:", dbErr);
    }

    if (!product) {
      product = DEFAULT_PRODUCTS.find((p) => p.id === pId) || {
        id: pId,
        name: "Article Boutique Bidan",
        price: 250,
      };
    }

    let newOrder: any = null;
    const orderData = {
      customerName: String(customerName).trim(),
      customerPhone: String(customerPhone).trim(),
      productId: product.id,
      quantity: parseInt(String(quantity), 10) || 1,
      status: "PENDING",
      notes: notes ? String(notes).trim() : null,
    };

    try {
      newOrder = await prisma.order.create({
        data: {
          ...orderData,
          trackingSteps: {
            create: [
              {
                status: "PENDING",
                message: "تم استلام الطلبية بنجاح، في انتظار تأكيد الأدمين 📋",
              },
            ],
          },
        },
        include: {
          product: true,
          trackingSteps: true,
        },
      });
    } catch (dbErr) {
      console.warn("DB order create failed, saving to inMemoryOrders:", dbErr);
      newOrder = {
        id: Date.now(),
        ...orderData,
        createdAt: new Date().toISOString(),
        product,
      };
    }

    inMemoryOrders.unshift(newOrder);

    return NextResponse.json(
      {
        success: true,
        message: "Commande enregistrée avec succès !",
        data: newOrder,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { success: false, error: "Impossible d'enregistrer la commande." },
      { status: 500 }
    );
  }
}
