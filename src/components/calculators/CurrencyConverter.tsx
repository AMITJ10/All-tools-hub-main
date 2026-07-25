import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Copy, RefreshCw, ArrowUpDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const currencies = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$' },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr' },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr' },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱' },
  { code: 'ILS', name: 'Israeli Shekel', symbol: '₪' },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč' },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft' },
  { code: 'RON', name: 'Romanian Leu', symbol: 'lei' },
  { code: 'BGN', name: 'Bulgarian Lev', symbol: 'лв' },
  { code: 'ISK', name: 'Icelandic Krona', symbol: 'kr' },
];

export const CurrencyConverter = () => {
  const [amount, setAmount] = useState('100');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [rateDate, setRateDate] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchExchangeRate = useCallback(async () => {
    if (fromCurrency === toCurrency) {
      setExchangeRate(1);
      setRateDate(new Date().toISOString().slice(0, 10));
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `https://api.frankfurter.app/latest?from=${fromCurrency}&to=${toCurrency}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch exchange rate');
      }

      const data = await response.json();
      const rate = data.rates[toCurrency];
      if (typeof rate !== "number") {
        throw new Error("The selected currency pair is unavailable");
      }
      
      setExchangeRate(rate);
      setRateDate(data.date);
      
      // Cache the rate
      localStorage.setItem(`rate_${fromCurrency}_${toCurrency}`, JSON.stringify({
        rate,
        date: data.date,
        timestamp: Date.now()
      }));
    } catch (error) {
      // Try to use cached rate
      const cached = localStorage.getItem(`rate_${fromCurrency}_${toCurrency}`);
      if (cached) {
        const { rate, date, timestamp } = JSON.parse(cached);
        const hoursSinceCache = (Date.now() - timestamp) / (1000 * 60 * 60);
        
        if (hoursSinceCache < 24) {
          setExchangeRate(rate);
          setRateDate(date || new Date(timestamp).toISOString().slice(0, 10));
          toast({
            title: "Using cached rate",
            description: "Live rates unavailable, using cached data",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Rate unavailable",
            description: "Could not fetch current exchange rate",
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Error",
          description: "Could not fetch exchange rate",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  }, [fromCurrency, toCurrency, toast]);

  useEffect(() => {
    fetchExchangeRate();
  }, [fetchExchangeRate]);

  useEffect(() => {
    if (exchangeRate !== null) {
      setConvertedAmount((parseFloat(amount) || 0) * exchangeRate);
    }
  }, [amount, exchangeRate]);

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const copyResult = async () => {
    if (convertedAmount !== null) {
      const result = `${amount} ${fromCurrency} = ${convertedAmount.toFixed(4)} ${toCurrency}`;
      try {
        await navigator.clipboard.writeText(result);
        toast({
          title: "Copied!",
          description: "Conversion result copied to clipboard",
        });
      } catch (err) {
        toast({
          title: "Copy failed",
          description: "Could not copy to clipboard",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      {/* Amount Input */}
      <div className="space-y-2">
        <Label htmlFor="amount">Amount</Label>
        <Input
          id="amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount"
          className="text-lg border-input-border focus:border-input-focus"
        />
      </div>

      {/* Currency Selection */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>From</Label>
          <Select value={fromCurrency} onValueChange={setFromCurrency}>
            <SelectTrigger className="border-input-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {currencies.map((currency) => (
                <SelectItem key={currency.code} value={currency.code}>
                  {currency.symbol} {currency.code}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>To</Label>
          <Select value={toCurrency} onValueChange={setToCurrency}>
            <SelectTrigger className="border-input-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {currencies.map((currency) => (
                <SelectItem key={currency.code} value={currency.code}>
                  {currency.symbol} {currency.code}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Swap Button */}
      <div className="flex justify-center">
        <Button
          variant="outline"
          size="sm"
          onClick={swapCurrencies}
          className="border-card-border hover:bg-muted"
        >
          <ArrowUpDown className="w-4 h-4" />
        </Button>
      </div>

      {/* Result */}
      {convertedAmount !== null && (
        <Card className="p-4 bg-accent-currency/10 border-accent-currency/20">
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">
              {convertedAmount.toFixed(4)} {toCurrency}
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              1 {fromCurrency} = {exchangeRate?.toFixed(6)} {toCurrency}
            </div>
            {rateDate && (
              <div className="text-xs text-muted-foreground mt-1">
                Reference date: {rateDate}
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={copyResult}
          disabled={convertedAmount === null}
          className="flex-1 border-card-border hover:bg-muted"
        >
          <Copy className="w-4 h-4 mr-2" />
          Copy Result
        </Button>
        <Button
          variant="outline"
          onClick={fetchExchangeRate}
          disabled={loading}
          className="border-card-border hover:bg-muted"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {/* Exchange Rate Info */}
      <div className="text-xs text-muted-foreground text-center">
        Informational reference rates sourced from European Central Bank data
      </div>
    </div>
  );
};
