import { useEffect, useState } from "react";
import { Loader2, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { brand } from "@/lib/brand";
import { formatMoney, formatRentalDate } from "@/lib/rental";
import { isRental } from "@/lib/shopify";
import { buildOrderMessage, whatsappOrderUrl } from "@/lib/whatsapp";
import { useCartStore } from "@/stores/cartStore";

export function CartDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const { items, isLoading, isSyncing, updateQuantity, removeItem, syncCart } = useCartStore();
  const totalItems = items.length;
  const totalPrice = items.reduce((sum, i) => sum + parseFloat(i.price.amount) * i.quantity, 0);
  const currency = items[0]?.price.currencyCode ?? "PKR";

  useEffect(() => {
    if (isOpen) void syncCart();
  }, [isOpen, syncCart]);

  // Orders and payment are arranged on WhatsApp, never through an online checkout.
  const handleOrder = () => {
    const message = buildOrderMessage(
      brand.name,
      items.map((i) => ({
        title: i.product.node.title,
        option: i.selectedOptions
          .map((o) => o.value)
          .filter((v) => v !== "Default Title")
          .join(", "),
        rental: isRental(i.product),
        quantity: i.quantity,
        unitPrice: parseFloat(i.price.amount),
        currency: i.price.currencyCode,
        rentalDate: i.rentalDate ?? null,
      })),
    );
    window.open(whatsappOrderUrl(brand.whatsappNumber, message), "_blank");
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="group/bag relative rounded-full"
          aria-label="Open bag"
        >
          <ShoppingBag className="size-5 transition-transform duration-300 group-hover/bag:-rotate-12 group-hover/bag:scale-110" />
          {totalItems > 0 && (
            <span
              key={totalItems}
              className="pop absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-[0.65rem] font-medium text-primary-foreground"
            >
              {totalItems}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex h-full w-full flex-col sm:max-w-md">
        <SheetHeader className="shrink-0">
          <SheetTitle className="font-display text-3xl">Your bag</SheetTitle>
          <SheetDescription>
            {totalItems === 0
              ? "Your bag is empty"
              : `${totalItems} item${totalItems === 1 ? "" : "s"} in your bag`}
          </SheetDescription>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col px-4 pb-4">
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <ShoppingBag className="size-10 text-muted-foreground" />
              <p className="text-muted-foreground">Nothing here yet.</p>
            </div>
          ) : (
            <>
              <ul className="min-h-0 flex-1 space-y-5 overflow-y-auto pr-1">
                {items.map((item) => {
                  const rental = isRental(item.product);
                  const image = item.product.node.images.edges[0]?.node;
                  const line = parseFloat(item.price.amount) * item.quantity;
                  return (
                    <li key={item.variantId} className="flex gap-4">
                      <div className="arch h-24 w-18 shrink-0 overflow-hidden bg-secondary">
                        {image && (
                          <img
                            src={image.url}
                            alt={item.product.node.title}
                            className="size-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="eyebrow text-muted-foreground">{rental ? "Rent" : "Buy"}</p>
                        <h4 className="truncate font-display text-xl">{item.product.node.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {[
                            ...item.selectedOptions
                              .map((o) => o.value)
                              .filter((v) => v !== "Default Title"),
                            ...(item.rentalDate
                              ? [`from ${formatRentalDate(item.rentalDate)}`]
                              : []),
                          ].join(" · ")}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            <Button
                              variant="outline"
                              size="icon"
                              className="size-7 rounded-full"
                              aria-label={rental ? "One day less" : "One less"}
                              onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            >
                              <Minus className="size-3" />
                            </Button>
                            <span className="min-w-14 text-center text-sm">
                              {rental
                                ? `${item.quantity} day${item.quantity === 1 ? "" : "s"}`
                                : item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="size-7 rounded-full"
                              aria-label={rental ? "One day more" : "One more"}
                              onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                            >
                              <Plus className="size-3" />
                            </Button>
                          </div>
                          <span className="font-medium">
                            {formatMoney(line, item.price.currencyCode)}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 shrink-0 rounded-full"
                        aria-label={`Remove ${item.product.node.title}`}
                        onClick={() => removeItem(item.variantId)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </li>
                  );
                })}
              </ul>
              <div className="shrink-0 space-y-4 border-t pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Total</span>
                  <span className="font-display text-2xl" data-testid="bag-total">
                    {formatMoney(totalPrice, currency)}
                  </span>
                </div>
                <Button
                  onClick={handleOrder}
                  className="w-full rounded-full"
                  size="lg"
                  disabled={isLoading || isSyncing}
                >
                  {isLoading || isSyncing ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <>
                      <MessageCircle className="mr-2 size-4" />
                      Order on WhatsApp
                    </>
                  )}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Your order opens in WhatsApp. We confirm it there and share how to pay.
                </p>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
