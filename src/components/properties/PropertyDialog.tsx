import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { useCompany } from "@/hooks/useCompany";
import { useClients } from "@/hooks/useClients";
import type { Tables } from "@/integrations/supabase/types";
import { ImageUpload, PropertyImage } from "./ImageUpload";

const propertySchema = z.object({
  title: z.string().min(3, "Título deve ter pelo menos 3 caracteres"),
  type: z.string().min(1, "Selecione o tipo"),
  status: z.string().min(1, "Selecione o status"),
  price_cents: z.number().min(0, "Preço deve ser positivo"),
  rental_price_cents: z.number().optional(),
  client_id: z.string().min(1, "Selecione o cliente proprietário"),
  address: z.string().min(5, "Endereço deve ter pelo menos 5 caracteres"),
  city: z.string().min(2, "Cidade obrigatória"),
  state: z.string().min(2, "Estado obrigatório"),
  zip_code: z.string().optional(),
  description: z.string().optional(),
  bedrooms: z.number().min(0).optional(),
  bathrooms: z.number().min(0).optional(),
  area_sqm: z.number().min(0).optional(),
  parking_spaces: z.number().min(0).optional(),
  images: z.array(z.object({
    url: z.string(),
    path: z.string(),
    isCover: z.boolean(),
    order: z.number(),
  })).max(15, "Máximo de 15 fotos permitido").optional(),
});

type PropertyFormData = z.infer<typeof propertySchema>;

interface PropertyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  property?: Tables<"properties">;
  onSave: (data: any) => void;
}

export function PropertyDialog({ open, onOpenChange, property, onSave }: PropertyDialogProps) {
  const { data: company, isLoading: isLoadingCompany } = useCompany();
  const { clients, isLoading: isLoadingClients } = useClients();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<PropertyFormData>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      title: "",
      type: "",
      status: "",
      price_cents: 0,
      rental_price_cents: undefined,
      client_id: "",
      address: "",
      city: "",
      state: "",
      zip_code: "",
      description: "",
      bedrooms: undefined,
      bathrooms: undefined,
      area_sqm: undefined,
      parking_spaces: undefined,
      images: [],
    },
  });

  useEffect(() => {
    if (property) {
      form.reset({
        title: property.title,
        type: property.type,
        status: property.status,
        price_cents: property.price_cents,
        rental_price_cents: property.rental_price_cents || undefined,
        client_id: (property as any).client_id || "",
        address: property.address,
        city: property.city,
        state: property.state,
        zip_code: property.zip_code || "",
        description: property.description || "",
        bedrooms: property.bedrooms || undefined,
        bathrooms: property.bathrooms || undefined,
        area_sqm: Number(property.area_sqm) || undefined,
        parking_spaces: property.parking_spaces || undefined,
        images: (property.images as unknown as PropertyImage[]) || [],
      });
    } else {
      form.reset({
        title: "",
        type: "",
        status: "",
        price_cents: 0,
        rental_price_cents: undefined,
        client_id: "",
        address: "",
        city: "",
        state: "",
        zip_code: "",
        description: "",
        bedrooms: undefined,
        bathrooms: undefined,
        area_sqm: undefined,
        parking_spaces: undefined,
        images: [],
      });
    }
  }, [property, form]);

  const onSubmit = async (data: PropertyFormData) => {
    if (!company) {
      toast({
        title: "Erro",
        description: "Empresa não encontrada. Recarregue a página e tente novamente.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const propertyData = {
        ...data,
        company_id: company.id,
        price_cents: Math.round(data.price_cents),
        rental_price_cents: data.rental_price_cents 
          ? Math.round(data.rental_price_cents) 
          : null,
        images: data.images || [],
        ...(property && { id: property.id }),
      };

      await onSave(propertyData);
      
      form.reset();
      onOpenChange(false);
      
      toast({
        title: "Sucesso!",
        description: property ? "Imóvel atualizado com sucesso!" : "Imóvel criado com sucesso!",
      });
    } catch (error) {
      console.error("Error saving property:", error);
      toast({
        title: "Erro ao salvar imóvel",
        description: error instanceof Error ? error.message : "Ocorreu um erro desconhecido",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{property ? "Editar Imóvel" : "Novo Imóvel"}</DialogTitle>
          <DialogDescription>
            {property ? "Atualize as informações do imóvel" : "Adicione um novo imóvel ao seu portfólio"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Apartamento Moderno no Centro" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="client_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cliente Proprietário *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o cliente" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {clients?.map((client) => (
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
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo do imóvel" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Apartamento">Apartamento</SelectItem>
                        <SelectItem value="Casa">Casa</SelectItem>
                        <SelectItem value="Cobertura">Cobertura</SelectItem>
                        <SelectItem value="Studio">Studio</SelectItem>
                        <SelectItem value="Terreno">Terreno</SelectItem>
                        <SelectItem value="Comercial">Comercial</SelectItem>
                      </SelectContent>
                    </Select>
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
                        <SelectItem value="Disponível">Disponível</SelectItem>
                        <SelectItem value="Negociação">Negociação</SelectItem>
                        <SelectItem value="Vendido">Vendido</SelectItem>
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
                name="price_cents"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preço de Venda (R$)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="450000"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value) * 100)}
                        value={field.value ? field.value / 100 : ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rental_price_cents"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preço de Aluguel (R$)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="2500"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value) * 100)}
                        value={field.value ? field.value / 100 : ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Endereço</FormLabel>
                  <FormControl>
                    <Input placeholder="Rua das Flores, 123" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cidade</FormLabel>
                    <FormControl>
                      <Input placeholder="São Paulo" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estado</FormLabel>
                    <FormControl>
                      <Input placeholder="SP" {...field} maxLength={2} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="zip_code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CEP</FormLabel>
                    <FormControl>
                      <Input placeholder="01234-567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-4 gap-4">
              <FormField
                control={form.control}
                name="bedrooms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quartos</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bathrooms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Banheiros</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="area_sqm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Área (m²)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="parking_spaces"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vagas</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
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
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descreva as características do imóvel..."
                      {...field}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="images"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <ImageUpload
                      images={(field.value as PropertyImage[]) || []}
                      onChange={(images: PropertyImage[]) => field.onChange(images)}
                      companyId={company?.id || ""}
                      propertyId={property?.id}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 justify-end pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                className="gradient-primary" 
                disabled={isSubmitting || isLoadingCompany || isLoadingClients || !company}
              >
                {isSubmitting 
                  ? "Salvando..." 
                  : (isLoadingCompany || isLoadingClients)
                    ? "Carregando..." 
                    : property ? "Atualizar" : "Criar"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
