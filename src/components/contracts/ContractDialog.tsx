import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useBrokers } from "@/hooks/useBrokers";

// Função para gerar número único de contrato
const generateContractNumber = () => {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `CT${timestamp}${random}`;
};

const contractFormSchema = z.object({
  contract_number: z.string().min(1, "Número do contrato é obrigatório"),
  contract_type: z.enum(["sale", "rental"], {
    required_error: "Tipo de contrato é obrigatório",
  }),
  property_id: z.string().min(1, "Imóvel é obrigatório"),
  client_id: z.string().min(1, "Cliente é obrigatório"),
  broker_id: z.string().min(1, "Corretor responsável é obrigatório"),
  start_date: z.string().min(1, "Data de início é obrigatória"),
  end_date: z.string().optional().nullable().transform(val => val || null),
  value_cents: z.number().min(1, "Valor deve ser maior que zero"),
  commission_percentage: z.number().min(0).max(100).optional().nullable(),
  payment_method: z.string().optional().nullable().transform(val => val || null),
  status: z.enum(["draft", "active", "completed", "cancelled"]),
  terms: z.string().optional().nullable().transform(val => val || null),
});

type ContractFormValues = z.infer<typeof contractFormSchema>;

interface ContractDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contract?: any;
  properties: any[];
  clients: any[];
  onSubmit: (data: any) => void;
}

export function ContractDialog({
  open,
  onOpenChange,
  contract,
  properties,
  clients,
  onSubmit,
}: ContractDialogProps) {
  const { data: brokers = [] } = useBrokers();
  
  const form = useForm<ContractFormValues>({
    resolver: zodResolver(contractFormSchema),
    defaultValues: {
      contract_number: "",
      contract_type: "sale",
      property_id: "",
      client_id: "",
      broker_id: "",
      start_date: "",
      end_date: "",
      value_cents: 0,
      commission_percentage: undefined,
      payment_method: "",
      status: "draft",
      terms: "",
    },
  });

  useEffect(() => {
    if (contract) {
      form.reset({
        contract_number: contract.contract_number,
        contract_type: contract.contract_type,
        property_id: contract.property_id,
        client_id: contract.client_id,
        broker_id: contract.broker_id || "",
        start_date: contract.start_date,
        end_date: contract.end_date || "",
        value_cents: contract.value_cents,
        commission_percentage: contract.commission_percentage || undefined,
        payment_method: contract.payment_method || "",
        status: contract.status,
        terms: contract.terms || "",
      });
    } else {
      form.reset({
        contract_number: generateContractNumber(), // Gera automaticamente
        contract_type: "sale",
        property_id: "",
        client_id: "",
        broker_id: "",
        start_date: "",
        end_date: "",
        value_cents: 0,
        commission_percentage: undefined,
        payment_method: "",
        status: "draft",
        terms: "",
      });
    }
  }, [contract, form]);

  const handleSubmit = (data: ContractFormValues) => {
    // Validação extra para value_cents
    if (!data.value_cents || data.value_cents === 0) {
      return; // O form já mostrará o erro do Zod
    }

    const submitData = {
      ...data,
      // Converter string vazia para null
      end_date: data.end_date && data.end_date.trim() !== "" ? data.end_date : null,
      payment_method: data.payment_method && data.payment_method.trim() !== "" ? data.payment_method : null,
      terms: data.terms && data.terms.trim() !== "" ? data.terms : null,
      commission_percentage: data.commission_percentage || null,
      commission_amount_cents: data.commission_percentage
        ? Math.round((data.value_cents * data.commission_percentage) / 100)
        : null,
    };

    console.log("✅ Dados do contrato corrigidos:", submitData);
    onSubmit(submitData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {contract ? "Editar Contrato" : "Criar Novo Contrato"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="contract_number"
                render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    Número do Contrato
                    <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Ex: 2025-001" 
                      {...field}
                      readOnly={!contract}
                      className={!contract ? "bg-muted" : ""}
                    />
                  </FormControl>
                  {!contract && (
                    <p className="text-xs text-muted-foreground">
                      Número gerado automaticamente
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contract_type"
                render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    Tipo de Contrato
                    <span className="text-destructive">*</span>
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sale">Venda</SelectItem>
                        <SelectItem value="rental">Locação</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="property_id"
                render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    Imóvel
                    <span className="text-destructive">*</span>
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o imóvel" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {properties.map((property) => (
                          <SelectItem key={property.id} value={property.id}>
                            {property.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="broker_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Corretor Responsável *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o corretor" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {brokers.map((broker) => (
                          <SelectItem key={broker.user_id} value={broker.user_id}>
                            {broker.full_name} ({broker.role_name})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="client_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    Cliente
                    <span className="text-destructive">*</span>
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o cliente" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {clients.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="start_date"
                render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    Data de Início
                    <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="end_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Término (opcional)</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} value={field.value || ""} />
                    </FormControl>
                    <p className="text-xs text-muted-foreground mt-1">
                      Deixe vazio para contratos sem prazo definido
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="value_cents"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      Valor (R$)
                      <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Ex: 150000.00"
                        {...field}
                        onChange={(e) => {
                          // Remove tudo exceto números e ponto decimal
                          let value = e.target.value.replace(/[^\d.]/g, '');
                          
                          // Converte para centavos no state do form
                          const numValue = parseFloat(value) || 0;
                          field.onChange(Math.round(numValue * 100));
                        }}
                        value={field.value ? (field.value / 100).toString() : ""}
                      />
                    </FormControl>
                    <FormMessage />
                    <p className="text-xs text-muted-foreground mt-1">
                      Digite o valor em reais (ex: 150000.00 para R$ 150.000,00)
                    </p>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="commission_percentage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Comissão (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value ? parseFloat(e.target.value) : undefined;
                          field.onChange(value);
                        }}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="payment_method"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Forma de Pagamento</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: À vista, Financiamento..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="draft">Rascunho</SelectItem>
                      <SelectItem value="active">Ativo</SelectItem>
                      <SelectItem value="completed">Concluído</SelectItem>
                      <SelectItem value="cancelled">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="terms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Termos do Contrato (opcional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Adicione termos e condições do contrato..."
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button type="submit">
                {contract ? "Salvar Alterações" : "Criar Contrato"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
