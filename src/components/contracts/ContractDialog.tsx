import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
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
import { FileText } from "lucide-react";
import { useBrokers } from "@/hooks/useBrokers";
import { useDefaultCommission } from "@/hooks/useDefaultCommission";
import { toast } from "@/hooks/use-toast";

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
  value_cents: z.number().refine((val) => val > 0, {
    message: "Valor deve ser maior que zero",
  }),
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
  const [autoFilledValue, setAutoFilledValue] = useState(false);
  const [contractFile, setContractFile] = useState<File | null>(null);
  const [existingFileUrl, setExistingFileUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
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
      value_cents: undefined as any,
      commission_percentage: undefined,
      payment_method: "",
      status: "draft",
      terms: "",
    },
  });

  const watchBrokerId = form.watch("broker_id");
  const { percentage: defaultCommission } = useDefaultCommission(watchBrokerId);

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
      // Carregar URL do PDF existente
      if (contract.documents?.pdf) {
        setExistingFileUrl(contract.documents.pdf);
      } else {
        setExistingFileUrl(null);
      }
    } else {
      form.reset({
        contract_number: generateContractNumber(), // Gera automaticamente
        contract_type: "sale",
        property_id: "",
        client_id: "",
        broker_id: "",
        start_date: "",
        end_date: "",
        value_cents: undefined as any,
        commission_percentage: undefined,
        payment_method: "",
        status: "draft",
        terms: "",
      });
      setExistingFileUrl(null);
      setContractFile(null);
    }
  }, [contract, form]);

  // Observar mudanças em property_id e contract_type para preencher valor automaticamente
  const watchPropertyId = form.watch("property_id");
  const watchContractType = form.watch("contract_type");
  
  useEffect(() => {
    if (watchPropertyId && watchContractType && !contract) {
      const selectedProperty = properties.find(p => p.id === watchPropertyId);
      if (selectedProperty) {
        const value = watchContractType === "rental" 
          ? selectedProperty.rental_price_cents 
          : selectedProperty.price_cents;
        
        if (!value || value === 0) {
          toast({
            title: "Atenção",
            description: `Este imóvel não possui ${watchContractType === "rental" ? "valor de locação" : "preço de venda"} cadastrado. Preencha manualmente.`,
            variant: "default",
          });
          form.setValue("value_cents", undefined as any);
          form.setError("value_cents", { 
            type: "manual",
            message: "Informe o valor do contrato" 
          });
          setAutoFilledValue(false);
        } else {
          form.setValue("value_cents", value);
          form.clearErrors("value_cents");
          setAutoFilledValue(true);
          setTimeout(() => setAutoFilledValue(false), 3000);
        }
      }
    }
  }, [watchPropertyId, watchContractType, properties, contract, form]);

  // Preencher % de comissão automaticamente quando corretor for selecionado
  useEffect(() => {
    if (watchBrokerId && defaultCommission !== null && defaultCommission !== undefined && !contract) {
      form.setValue("commission_percentage", defaultCommission);
      if (defaultCommission > 0) {
        toast({
          title: "Comissão preenchida automaticamente",
          description: `${defaultCommission}% (padrão do corretor)`,
        });
      }
    }
  }, [watchBrokerId, defaultCommission, contract, form]);

  const handleSubmit = async (data: ContractFormValues) => {
    // Validar se value_cents está preenchido
    if (!data.value_cents || data.value_cents === 0) {
      form.setError("value_cents", {
        type: "manual",
        message: "Valor do contrato é obrigatório"
      });
      return;
    }

    let documentUrl = existingFileUrl;

    // Se há arquivo novo, fazer upload
    if (contractFile) {
      setIsUploading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        const { data: profile } = await supabase
          .from('profiles')
          .select('company_id')
          .eq('user_id', user?.id)
          .single();

        if (!profile?.company_id) {
          toast({
            title: "Erro",
            description: "Empresa não identificada",
            variant: "destructive",
          });
          setIsUploading(false);
          return;
        }

        const fileName = `${profile.company_id}/${data.contract_number}_${Date.now()}.pdf`;
        
        const { error: uploadError } = await supabase.storage
          .from('contracts')
          .upload(fileName, contractFile, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) throw uploadError;

        // Gerar URL pública assinada (válida por 1 ano)
        const { data: urlData } = await supabase.storage
          .from('contracts')
          .createSignedUrl(fileName, 31536000); // 1 ano

        documentUrl = urlData?.signedUrl || null;
      } catch (error) {
        console.error('Erro no upload:', error);
        toast({
          title: "Erro ao fazer upload",
          description: "Não foi possível fazer upload do documento",
          variant: "destructive",
        });
        setIsUploading(false);
        return;
      } finally {
        setIsUploading(false);
      }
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
      documents: documentUrl ? { pdf: documentUrl } : contract?.documents || null,
      // Preencher signed_at automaticamente quando contrato for ativo ou concluído
      signed_at: (data.status === 'active' || data.status === 'completed') 
        ? (contract?.signed_at || new Date().toISOString()) 
        : null,
    };

    console.log("✅ Dados do contrato corrigidos:", submitData);
    onSubmit(submitData);
    // Não fechar o diálogo imediatamente - deixar onSuccess cuidar disso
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
                    <FormLabel className="flex items-center gap-2">
                      Valor (R$)
                      <span className="text-destructive">*</span>
                      {autoFilledValue && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                          ✓ Preenchido automaticamente
                        </span>
                      )}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder={watchPropertyId ? "Valor preenchido automaticamente" : "Selecione um imóvel primeiro"}
                        {...field}
                        onChange={(e) => {
                          // Remove tudo exceto números e ponto decimal
                          let value = e.target.value.replace(/[^\d.]/g, '');
                          
                          // Converte para centavos no state do form
                          const numValue = parseFloat(value) || 0;
                          field.onChange(Math.round(numValue * 100));
                        }}
                        value={field.value ? (field.value / 100).toString() : ""}
                        disabled={!watchPropertyId && !contract}
                      />
                    </FormControl>
                    <FormMessage />
                    <p className="text-xs text-muted-foreground mt-1">
                      {watchPropertyId 
                        ? "Valor preenchido automaticamente. Você pode editá-lo se necessário."
                        : "Selecione um imóvel para preencher automaticamente"}
                    </p>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="commission_percentage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      Comissão (%)
                      {watchBrokerId && defaultCommission !== null && defaultCommission !== undefined && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                          ✓ {defaultCommission}% (padrão)
                        </span>
                      )}
                    </FormLabel>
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
                    <p className="text-xs text-muted-foreground mt-1">
                      {watchBrokerId 
                        ? "Preenchido com % padrão do corretor. Você pode editá-lo."
                        : "Selecione um corretor para preencher automaticamente"}
                    </p>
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

            <div className="space-y-2">
              <FormLabel htmlFor="contract_pdf">Documento do Contrato (PDF)</FormLabel>
              <div className="flex gap-2">
                <Input
                  id="contract_pdf"
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.type !== 'application/pdf') {
                        toast({
                          title: "Erro",
                          description: "Apenas arquivos PDF são permitidos",
                          variant: "destructive",
                        });
                        e.target.value = '';
                        return;
                      }
                      if (file.size > 10 * 1024 * 1024) {
                        toast({
                          title: "Erro",
                          description: "Arquivo deve ter no máximo 10MB",
                          variant: "destructive",
                        });
                        e.target.value = '';
                        return;
                      }
                      setContractFile(file);
                    }
                  }}
                />
                {existingFileUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => window.open(existingFileUrl, '_blank')}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Ver PDF
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Formato: PDF | Tamanho máximo: 10MB
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button 
                type="submit"
                disabled={form.formState.isSubmitting || isUploading}
              >
                {(form.formState.isSubmitting || isUploading)
                  ? "Salvando..." 
                  : (contract ? "Salvar Alterações" : "Criar Contrato")
                }
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
