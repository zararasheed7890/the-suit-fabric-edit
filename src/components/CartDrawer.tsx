import { useState } from "react";
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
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
import { CURRENCY, isRental } from "@/lib/products";
import { buildOrderMessage, whatsappOrderUrl } from "@/lib/whatsapp";
import { useCartStore } from "@/stores/cartStore";

export function CartDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const { items, updateQuantity, removeItem } = useCartStore();
  const totalItems = items.length;
  const totalPrice = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  // Orders and payment are arranged on WhatsApp, never through an online checkout.
  const handleOrder = () => {
    const message = buildOrderMessage(
      brand.name,
      items.map((i) => ({
        title: i.product.title,
        option: isRental(i.product) ? i.product.size : "",
        rental: isRental(i.product),
        quantity: i.quantity,
        unitPrice: i.product.price,
        currency: CURRENCY,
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
                  const image = item.product.images[0];
                  const line = item.product.price * item.quantity;
                  const id = item.product.id;
                  return (
                    <li key={id} className="flex gap-4">
                      <div className="arch h-24 w-18 shrink-0 overflow-hidden bg-secondary">
                        {image && (
                          <img
                            src={image}
                            alt={item.product.title}
                            loading="lazy"
                            className="size-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="eyebrow text-muted-foreground">{rental ? "Rent" : "Buy"}</p>
                        <h4 className="truncate font-display text-xl">{item.product.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {[
                            ...(rental ? [item.product.size] : []),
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
                              onClick={() => updateQuantity(id, item.quantity - 1)}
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
                              onClick={() => updateQuantity(id, item.quantity + 1)}
                            >
                              <Plus className="size-3" />
                            </Button>
                          </div>
                          <span className="font-medium">
                            {formatMoney(line, CURRENCY)}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 shrink-0 rounded-full"
                        aria-label={`Remove ${item.product.title}`}
                        onClick={() => removeItem(id)}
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
                    {formatMoney(totalPrice, CURRENCY)}
                  </span>
                </div>
                <Button onClick={handleOrder} className="w-full rounded-full" size="lg">
                  <MessageCircle className="mr-2 size-4" />
                  Order on WhatsApp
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
