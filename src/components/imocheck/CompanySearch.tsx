import { useState, FormEvent } from "react";
import { Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Props {
  onSearch: (cui: string) => void;
  loading?: boolean;
  initialValue?: string;
}

export function CompanySearch({ onSearch, loading, initialValue = "" }: Props) {
  const [value, setValue] = useState(initialValue);

  function submit(e: FormEvent) {
    e.preventDefault();
    const clean = value.replace(/^RO/i, "").trim();
    if (!/^\d{2,10}$/.test(clean)) return;
    onSearch(clean);
  }

  return (
    <form onSubmit={submit} className="flex gap-2 w-full max-w-2xl">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Introdu CUI / CIF (ex: 12345678)"
          className="pl-10 h-12 bg-card border-border text-base"
          inputMode="numeric"
        />
      </div>
      <Button
        type="submit"
        disabled={loading}
        className="h-12 px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Analizează"}
      </Button>
    </form>
  );
}
