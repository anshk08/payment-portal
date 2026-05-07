"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CardPreview from "@/components/CardPreview";
import PaymentForm from "@/components/PaymentForm";
import TransactionHistory from "@/components/TransactionHistory";
import { usePaymentStore } from "@/store/paymentStore";
import { ShoppingCart, History } from "lucide-react";

export default function Page() {
  const [activeTab, setActiveTab] = useState("checkout");
  const { status } = usePaymentStore();
  const [formData, setFormData] = useState({
    cardholder: "",
    cardNumber: "",
    expiry: "",
  });

  if (status === "success" && activeTab === "checkout") {
    setActiveTab("transactions");
  }

  return (
    <div className="bg-background">
      <main className="max-w-6xl mx-auto px-6 sm:px-8 py-6 sm:py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="checkout">
              <ShoppingCart className="w-4 h-4" />
              <span>Checkout</span>
            </TabsTrigger>
            <TabsTrigger value="transactions">
              <History className="w-4 h-4" />
              <span>Transactions</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="checkout" className="mt-6 sm:mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              <div className="flex items-start justify-center lg:justify-start order-1">
                <div className="w-full max-w-sm">
                  <CardPreview
                    cardholder={formData.cardholder}
                    cardNumber={formData.cardNumber}
                    expiry={formData.expiry}
                  />
                </div>
              </div>

              <div className="flex flex-col justify-start order-2">
                <div className="w-full">
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    Payment Details
                  </h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    Enter your card and amount to continue
                  </p>

                  <PaymentForm
                    onSuccess={() => {
                      setFormData({
                        cardholder: "",
                        cardNumber: "",
                        expiry: "",
                      });
                    }}
                    onFormDataChange={(data) => {
                      setFormData({
                        cardholder: data.cardholder,
                        cardNumber: data.cardNumber,
                        expiry: data.expiry,
                      });
                    }}
                    onTabChange={(tab) => setActiveTab(tab)}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="transactions" className="mt-6 sm:mt-8">
            <TransactionHistory />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
