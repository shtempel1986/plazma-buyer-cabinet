import { BuyerCabinet } from "@/components/BuyerCabinet";
import order from "@/data/order.json";
import { assertOrderIntegrity } from "@/lib/order";
import type { Order } from "@/lib/types";

const typedOrder = order as Order;
assertOrderIntegrity(typedOrder);

export default function HomePage() {
  return <BuyerCabinet order={typedOrder} />;
}
