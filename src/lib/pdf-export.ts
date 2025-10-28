import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Company {
  name: string;
  cnpj?: string;
  address?: string;
  city?: string;
  state?: string;
}

interface PayrollData {
  user_id: string;
  full_name: string;
  role: string;
  fixed_salary_cents: number;
  commission_total_cents: number;
  benefits_total_cents: number;
  gross_total_cents: number;
}

interface ReportData {
  [key: string]: any;
}

const formatCurrency = (cents: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
};

export function exportPayrollPDF(
  payrollData: PayrollData[],
  company: Company,
  dateRange: { from: Date; to: Date }
) {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text(company.name || "Empresa", 14, 20);
  
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(`CNPJ: ${company.cnpj || "N/A"}`, 14, 28);
  
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("FOLHA DE PAGAMENTO", 14, 40);
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const periodText = `Período: ${dateRange.from.toLocaleDateString("pt-BR")} a ${dateRange.to.toLocaleDateString("pt-BR")}`;
  doc.text(periodText, 14, 48);

  // Preparar dados da tabela
  const tableData = payrollData.map((person) => [
    person.full_name,
    person.role,
    formatCurrency(person.fixed_salary_cents || 0),
    formatCurrency(person.commission_total_cents || 0),
    formatCurrency(person.benefits_total_cents || 0),
    formatCurrency(person.gross_total_cents || 0),
  ]);

  // Calcular totais
  const totalSalary = payrollData.reduce((sum, p) => sum + (p.fixed_salary_cents || 0), 0);
  const totalCommission = payrollData.reduce((sum, p) => sum + (p.commission_total_cents || 0), 0);
  const totalBenefits = payrollData.reduce((sum, p) => sum + (p.benefits_total_cents || 0), 0);
  const totalGross = payrollData.reduce((sum, p) => sum + (p.gross_total_cents || 0), 0);

  // Adicionar linha de totais
  tableData.push([
    "TOTAL",
    "",
    formatCurrency(totalSalary),
    formatCurrency(totalCommission),
    formatCurrency(totalBenefits),
    formatCurrency(totalGross),
  ]);

  // Gerar tabela
  autoTable(doc, {
    startY: 55,
    head: [["Nome", "Cargo", "Salário", "Comissões", "Benefícios", "Total Bruto"]],
    body: tableData,
    theme: "grid",
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255,
      fontStyle: "bold",
    },
    footStyles: {
      fillColor: [229, 231, 235],
      textColor: 0,
      fontStyle: "bold",
    },
    columnStyles: {
      0: { cellWidth: 50 },
      1: { cellWidth: 35 },
      2: { cellWidth: 25, halign: "right" },
      3: { cellWidth: 25, halign: "right" },
      4: { cellWidth: 25, halign: "right" },
      5: { cellWidth: 30, halign: "right" },
    },
    didParseCell: (data) => {
      // Aplicar negrito na última linha (totais)
      if (data.row.index === tableData.length - 1) {
        data.cell.styles.fontStyle = "bold";
        data.cell.styles.fillColor = [229, 231, 235];
      }
    },
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Gerado em ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR")}`,
      14,
      doc.internal.pageSize.height - 10
    );
    doc.text(
      `Página ${i} de ${pageCount}`,
      doc.internal.pageSize.width - 40,
      doc.internal.pageSize.height - 10
    );
  }

  // Salvar
  const fileName = `Folha_Pagamento_${dateRange.from.toLocaleDateString("pt-BR").replace(/\//g, "-")}_${dateRange.to.toLocaleDateString("pt-BR").replace(/\//g, "-")}.pdf`;
  doc.save(fileName);
}

export function exportReportPDF(
  reportType: string,
  data: ReportData[],
  company: Company,
  title: string
) {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text(company.name || "Empresa", 14, 20);
  
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(title.toUpperCase(), 14, 35);
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Gerado em: ${new Date().toLocaleString("pt-BR")}`, 14, 43);

  // Preparar dados conforme tipo de relatório
  let tableHead: string[] = [];
  let tableData: any[][] = [];

  switch (reportType) {
    case "properties":
      tableHead = ["Título", "Tipo", "Status", "Preço"];
      tableData = data.map((item) => [
        item.title || "N/A",
        item.type || "N/A",
        item.status || "N/A",
        formatCurrency(item.price_cents || 0),
      ]);
      break;

    case "contracts":
      tableHead = ["Número", "Tipo", "Status", "Valor"];
      tableData = data.map((item) => [
        item.contract_number || "N/A",
        item.contract_type || "N/A",
        item.status || "N/A",
        formatCurrency(item.value_cents || 0),
      ]);
      break;

    case "financial":
      tableHead = ["Data", "Descrição", "Categoria", "Tipo", "Valor"];
      tableData = data.map((item) => [
        new Date(item.due_date).toLocaleDateString("pt-BR"),
        item.description || "N/A",
        item.category || "N/A",
        item.transaction_type === "income" ? "Receita" : "Despesa",
        formatCurrency(item.amount_cents || 0),
      ]);
      break;

    case "team-performance":
      tableHead = ["Corretor", "Contratos", "Volume", "Comissão Bruta", "Comissão Líquida"];
      tableData = data.map((item) => [
        item.broker_name || "N/A",
        item.contracts_count?.toString() || "0",
        formatCurrency(item.total_sales_volume_cents || 0),
        formatCurrency(item.gross_commission_cents || 0),
        formatCurrency(item.net_commission_cents || 0),
      ]);
      break;

    default:
      tableHead = ["Item", "Valor"];
      tableData = data.map((item) => [
        JSON.stringify(item, null, 2),
        "",
      ]);
  }

  // Gerar tabela
  autoTable(doc, {
    startY: 50,
    head: [tableHead],
    body: tableData,
    theme: "grid",
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255,
      fontStyle: "bold",
    },
    styles: {
      fontSize: 9,
    },
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Gerado em ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR")}`,
      14,
      doc.internal.pageSize.height - 10
    );
    doc.text(
      `Página ${i} de ${pageCount}`,
      doc.internal.pageSize.width - 40,
      doc.internal.pageSize.height - 10
    );
  }

  // Salvar
  const fileName = `Relatorio_${reportType}_${new Date().toISOString().split("T")[0]}.pdf`;
  doc.save(fileName);
}
