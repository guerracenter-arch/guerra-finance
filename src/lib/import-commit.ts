import type { Client, ImportRowPreview, Installment, Project } from "@/types";

export function commitImport(
  rows: ImportRowPreview[],
  existingProjects: Project[],
  existingClients: Client[],
  existingInstallments: Installment[]
): {
  projects: Project[];
  clients: Client[];
  installments: Installment[];
} {
  const selected = rows.filter((r) => r.selected);
  const projects = [...existingProjects];
  const clients = [...existingClients];
  const installments = [...existingInstallments];
  const clientMap = new Map<string, Client>();

  for (const row of selected) {
    const clientKey = `${row.client_name}|${row.cpf_cnpj || ""}|${row.unit}`;
    let client = clientMap.get(clientKey);

    if (!client) {
      const existing = clients.find(
        (c) =>
          c.name === row.client_name &&
          (row.cpf_cnpj ? c.cpf_cnpj === row.cpf_cnpj : true) &&
          c.unit === row.unit
      );
      if (existing) {
        client = existing;
      } else {
        let project = projects.find((p) => p.name === row.project_name);
        if (!project) {
          project = {
            id: `proj-${Date.now()}-${projects.length}`,
            name: row.project_name,
            total_units: 0,
            total_contract_value: 0,
            created_at: new Date().toISOString(),
          };
          projects.push(project);
        }
        client = {
          id: `cli-${Date.now()}-${clients.length}`,
          project_id: project.id,
          name: row.client_name,
          cpf_cnpj: row.cpf_cnpj,
          email: row.email,
          phone: row.phone,
          unit: row.unit,
          contract_value: row.contract_value,
          total_paid: 0,
          pending_balance: 0,
          overdue_balance: 0,
          delinquency_level: "none",
          installments_count: 0,
          paid_count: 0,
          overdue_count: 0,
          created_at: new Date().toISOString(),
        };
        clients.push(client);
      }
      clientMap.set(clientKey, client);
    }

    const inst: Installment = {
      id: `inst-${client.id}-${row.installment_number}-${Date.now()}`,
      client_id: client.id,
      project_id: client.project_id,
      number: row.installment_number,
      amount: row.installment_amount,
      due_date: row.due_date,
      paid_date: row.paid_date,
      status: row.status,
    };
    installments.push(inst);

    client.installments_count += 1;
    if (row.status === "paid") {
      client.total_paid += row.installment_amount;
      client.paid_count += 1;
    } else if (row.status === "overdue") {
      client.overdue_balance += row.installment_amount;
      client.overdue_count += 1;
    } else {
      client.pending_balance += row.installment_amount;
    }
    if (row.contract_value > client.contract_value) {
      client.contract_value = row.contract_value;
    }
  }

  for (const p of projects) {
    const pClients = clients.filter((c) => c.project_id === p.id);
    p.total_units = new Set(pClients.map((c) => c.unit)).size;
    p.total_contract_value = pClients.reduce((s, c) => s + c.contract_value, 0);
  }

  return { projects, clients, installments };
}
