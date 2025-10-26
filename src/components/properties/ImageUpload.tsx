import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { X, Star, Upload, Image as ImageIcon } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export interface PropertyImage {
  url: string;
  path: string;
  isCover: boolean;
  order: number;
}

interface ImageUploadProps {
  images: PropertyImage[];
  onChange: (images: PropertyImage[]) => void;
  companyId: string;
  propertyId?: string;
}

export function ImageUpload({ images, onChange, companyId, propertyId }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = 15 - images.length;
    if (files.length > remainingSlots) {
      toast({
        title: "Limite excedido",
        description: `Você pode adicionar apenas ${remainingSlots} foto(s) a mais.`,
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    const newImages: PropertyImage[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
          toast({
            title: "Arquivo muito grande",
            description: `${file.name} excede 5MB`,
            variant: "destructive",
          });
          continue;
        }

        // Validate file type
        if (!file.type.match(/image\/(jpeg|jpg|png|webp)/)) {
          toast({
            title: "Formato inválido",
            description: `${file.name} não é JPG, PNG ou WEBP`,
            variant: "destructive",
          });
          continue;
        }

        // Generate unique filename
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(7);
        const ext = file.name.split(".").pop();
        const fileName = `${timestamp}-${randomStr}.${ext}`;
        const filePath = `${companyId}/${propertyId || "temp"}/${fileName}`;

        // Upload to storage
        const { error: uploadError, data } = await supabase.storage
          .from("property-images")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        // Get public URL
        const { data: urlData } = supabase.storage
          .from("property-images")
          .getPublicUrl(filePath);

        const newImage: PropertyImage = {
          url: urlData.publicUrl,
          path: filePath,
          isCover: images.length === 0 && i === 0, // First image is cover by default
          order: images.length + i,
        };

        newImages.push(newImage);
      }

      onChange([...images, ...newImages]);
      toast({ title: `${newImages.length} foto(s) adicionada(s)` });
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Erro ao fazer upload",
        description: "Tente novamente",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async (index: number) => {
    const imageToRemove = images[index];
    
    try {
      // Delete from storage
      await supabase.storage
        .from("property-images")
        .remove([imageToRemove.path]);

      // Remove from array and reorder
      const newImages = images
        .filter((_, i) => i !== index)
        .map((img, i) => ({
          ...img,
          order: i,
          isCover: img.isCover && i === 0 ? true : (i === 0 && !images.some(im => im.isCover) ? true : img.isCover),
        }));

      // If removed image was cover, make first image the new cover
      if (imageToRemove.isCover && newImages.length > 0) {
        newImages[0].isCover = true;
      }

      onChange(newImages);
      toast({ title: "Foto removida" });
    } catch (error) {
      console.error("Delete error:", error);
      toast({
        title: "Erro ao remover foto",
        variant: "destructive",
      });
    }
  };

  const handleSetCover = (index: number) => {
    const newImages = images.map((img, i) => ({
      ...img,
      isCover: i === index,
    }));
    onChange(newImages);
    toast({ title: "Foto de capa definida" });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">
          Fotos do Imóvel ({images.length}/15)
        </label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading || images.length >= 15}
          onClick={() => document.getElementById("image-upload")?.click()}
        >
          <Upload className="h-4 w-4 mr-2" />
          {uploading ? "Enviando..." : "Adicionar Fotos"}
        </Button>
        <input
          id="image-upload"
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={handleFileSelect}
          disabled={uploading || images.length >= 15}
        />
      </div>

      {images.length === 0 ? (
        <div className="border-2 border-dashed rounded-lg p-8 text-center">
          <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">
            Nenhuma foto adicionada ainda
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            JPG, PNG ou WEBP • Máximo 5MB por foto • Até 15 fotos
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {images.map((image, index) => (
            <div
              key={image.path}
              className="relative aspect-square rounded-lg overflow-hidden border group"
            >
              <img
                src={image.url}
                alt={`Foto ${index + 1}`}
                className="w-full h-full object-cover"
              />
              
              {/* Overlay with actions */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={image.isCover ? "default" : "secondary"}
                  onClick={() => handleSetCover(index)}
                  className="h-8 px-2"
                >
                  <Star className={`h-4 w-4 ${image.isCover ? "fill-current" : ""}`} />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => handleRemove(index)}
                  className="h-8 px-2"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Cover badge */}
              {image.isCover && (
                <div className="absolute top-2 left-2 bg-primary text-primary-foreground px-2 py-1 rounded-md text-xs font-semibold flex items-center gap-1">
                  <Star className="h-3 w-3 fill-current" />
                  Capa
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}