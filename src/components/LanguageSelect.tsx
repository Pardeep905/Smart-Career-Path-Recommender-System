import { useTranslation } from "react-i18next";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Languages } from "lucide-react";

export const LanguageSelect = () => {
  const { i18n } = useTranslation();
  const change = (v: string) => { i18n.changeLanguage(v); localStorage.setItem("careerai-lang", v); };
  return (
    <Select value={i18n.language} onValueChange={change}>
      <SelectTrigger className="w-[140px] glass">
        <Languages className="w-4 h-4 mr-2" /><SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="en">English</SelectItem>
        <SelectItem value="hi">हिन्दी</SelectItem>
        
      </SelectContent>
    </Select>
  );
};
