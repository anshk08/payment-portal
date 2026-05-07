"use client";

import { useEffect, useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { maskCardNumber } from "@/utils/cardFormatter";
import { usePaymentStore } from "@/store/paymentStore";
import { getTransactions } from "@/utils/api";
import { Search } from "lucide-react";

export default function TransactionHistory() {
  const { transactions, setTransactions } = usePaymentStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "Success" | "Failed"
  >("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadTransactions = async () => {
      setIsLoading(true);
      const data = await getTransactions();
      setTransactions(data);
      setIsLoading(false);
    };

    loadTransactions();
  }, [setTransactions]);

  const filteredTransactions = useMemo(() => {
    let filtered = transactions;

    if (statusFilter !== "all") {
      filtered = filtered.filter((t) => t.status === statusFilter);
    }

    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.transactionId.toLowerCase().includes(lowerSearch) ||
          t.cardholder.toLowerCase().includes(lowerSearch) ||
          t.cardNumber.toLowerCase().includes(lowerSearch),
      );
    }

    return filtered;
  }, [transactions, searchTerm, statusFilter]);

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(date);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-0.5">
          Transaction History
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          View all your payment transactions
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by id, name, or card..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-background border-border"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(value) =>
            setStatusFilter(value as "all" | "Success" | "Failed")
          }
        >
          <SelectTrigger className="w-full sm:w-48 bg-background border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="Success">Success</SelectItem>
            <SelectItem value="Failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto border border-border rounded-lg">
        <Table>
          <TableHeader className="bg-secondary">
            <TableRow>
              <TableHead className="text-foreground font-semibold">
                Date
              </TableHead>
              <TableHead className="text-foreground font-semibold">
                Transaction
              </TableHead>
              <TableHead className="text-foreground font-semibold">
                Card
              </TableHead>
              <TableHead className="text-foreground font-semibold">
                Amount
              </TableHead>
              <TableHead className="text-foreground font-semibold">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-8 text-muted-foreground"
                >
                  Loading transactions...
                </TableCell>
              </TableRow>
            ) : filteredTransactions.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-8 text-muted-foreground"
                >
                  {transactions.length === 0
                    ? "No transactions yet"
                    : "No matching transactions"}
                </TableCell>
              </TableRow>
            ) : (
              filteredTransactions.map((transaction) => (
                <TableRow
                  key={transaction.transactionId}
                  className="hover:bg-secondary cursor-pointer border-b border-border"
                >
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(transaction.timestamp)}
                  </TableCell>
                  <TableCell className="text-sm font-mono text-foreground">
                    {transaction.transactionId.slice(0, 8)}...
                  </TableCell>
                  <TableCell className="text-sm font-mono text-muted-foreground">
                    {maskCardNumber(transaction.cardNumber)}
                  </TableCell>
                  <TableCell className="text-sm font-medium text-foreground">
                    ₹{transaction.amount.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-sm">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        transaction.status === "Success"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {transaction.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
