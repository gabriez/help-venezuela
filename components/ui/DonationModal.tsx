"use client";

import { ExternalLink, X } from "lucide-react";
import { DONATION_LINKS } from "@/lib/donations";
import type { DonationEntry } from "@/lib/donations";

interface DonationModalProps {
	open: boolean;
	onClose: () => void;
}

function DonationCard({ entry }: { entry: DonationEntry }) {
	return (
		<a
			href={entry.url}
			target="_blank"
			rel="noopener noreferrer"
			className="block bg-surface-container rounded-xl p-4 space-y-3 border border-outline-variant/40 hover:bg-surface-container-high transition-none"
		>
			<div className="flex items-start justify-between gap-2">
				<h4 className="font-heading text-headline-sm text-on-surface">
					{entry.organization}
				</h4>
				<ExternalLink
					size={16}
					className="shrink-0 mt-1 text-secondary shrink-0"
				/>
			</div>
			<p className="text-sm text-on-surface-variant leading-relaxed">
				{entry.description}
			</p>
		</a>
	);
}

export default function DonationModal({ open, onClose }: DonationModalProps) {
	if (!open) return null;

	return (
		<>
			<div
				className="fixed inset-0 z-[200] bg-black/60"
				onClick={onClose}
			/>

			<div className="fixed inset-0 z-[210] flex items-start justify-center p-0 md:p-4 overflow-y-auto">
				<div className="w-full min-h-dvh md:min-h-0 md:max-h-[85vh] md:max-w-xl bg-surface-container-low md:border md:border-outline-variant md:rounded-2xl overflow-hidden flex flex-col mt-0 md:mt-[5vh]">
					{/* Header */}
					<div className="flex items-center justify-between px-4 md:px-5 py-4 border-b border-outline-variant shrink-0">
						<h2 className="font-heading text-headline-sm text-on-surface">
							Donaciones
						</h2>
						<button
							onClick={onClose}
							className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-on-surface-variant hover:bg-surface-container"
							aria-label="Cerrar"
						>
							<X size={20} />
						</button>
					</div>

					{/* List */}
					<div className="flex-1 overflow-y-auto px-4 md:px-5 py-4 space-y-3">
						{DONATION_LINKS.map((entry) => (
							<DonationCard key={entry.id} entry={entry} />
						))}
					</div>
				</div>
			</div>
		</>
	);
}
