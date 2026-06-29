/**
 * Donation links — organizaciones y plataformas para donar a Venezuela.
 *
 * Data estática que se muestra en el modal de donaciones.
 * Solo incluye los links proporcionados personalmente.
 */

export interface DonationEntry {
	id: string;
	organization: string;
	description: string;
	url: string;
}

export const DONATION_LINKS: DonationEntry[] = [
	{
		id: "caritas",
		organization: "Cáritas Venezuela",
		description:
			"Red de la Iglesia Católica que distribuye alimentos, medicinas y brinda apoyo comunitario.",
		url: "https://caritasvenezuela.org/donaciones/?fbclid=PAZnRzaASvhPVmdHNoBKzNXHRkZXgErL5XZXh0bgNhZW0CMTEAc3J0YwZhcHBfaWQPMTI0MDI0NTc0Mjg3NDE0AAGnW3up1CVkt8O73yxt3OpU8Eftspk0LcPRdMCvfYMU49xW08-aCQ-4fSaqomE_aem_6hzUDOLmp3my4lhqVLT9yg",
	},
	{
		id: "gofundme",
		organization: "Campaña GoFundMe — Ayuda Urgente Venezuela",
		description:
			"Campaña de recaudación de fondos para asistencia humanitaria directa: alimentos, medicinas y traslados de emergencia.",
		url: "https://gofund.me/8bed28f4a",
	},
];
