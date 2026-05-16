import { Router } from "express";
import { prisma } from "../databases/prisma.database.js";

const router = Router();

router.get("/income", async (req, res) => {
    try {
        let { startDate, endDate } = req.query;

        // Default dates: start of current month and today
        if (!startDate) {
            const today = new Date();
            startDate = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
        }
        if (!endDate) {
            endDate = new Date().toISOString().split('T')[0];
        }

        const dateFilter = {
            gte: new Date(startDate),
            lte: new Date(endDate)
        };

        const directPayments = await prisma.reservationPayment.findMany({
            where: {
                reservation_payment_status: "COMPLETED",
                reservation_payment_date: dateFilter
            },
            include: {
                reservation_list: {
                    include: { Client: true }
                }
            }
        });

        const creditPayments = await prisma.reservationCreditPayment.findMany({
            where: {
                credit_payment_status: "COMPLETED",
                credit_payment_date: dateFilter
            },
            include: {
                reservation_credit_installment: {
                    include: {
                        reservation_credit_plain: {
                            include: {
                                reservation_list: {
                                    include: { Client: true }
                                }
                            }
                        }
                    }
                }
            }
        });

        const directTransactions = directPayments.map(p => ({
            type: "DIRECT_PAYMENT",
            id: p.reservation_payment_id,
            amount: Number(p.reservation_payment_mount),
            date: p.reservation_payment_date,
            reference: p.reservation_payment_reference,
            client: `${p.reservation_list.Client.client_names} ${p.reservation_list.Client.client_lastnames}`
        }));

        const creditTransactions = creditPayments.map(p => ({
            type: "CREDIT_PAYMENT",
            id: p.credit_payment_id,
            amount: Number(p.credit_payment_mount),
            date: p.credit_payment_date,
            reference: p.reference,
            client: `${p.reservation_credit_installment.reservation_credit_plain.reservation_list.Client.client_names} ${p.reservation_credit_installment.reservation_credit_plain.reservation_list.Client.client_lastnames}`
        }));

        const allTransactions = [...directTransactions, ...creditTransactions].sort((a, b) => new Date(b.date) - new Date(a.date));

        const totalIncome = allTransactions.reduce((sum, t) => sum + t.amount, 0);
        const directTotal = directTransactions.reduce((sum, t) => sum + t.amount, 0);
        const creditTotal = creditTransactions.reduce((sum, t) => sum + t.amount, 0);

        res.json({
            status: 200,
            message: "Reporte de ingresos generado",
            meta: {
                startDate: startDate || null,
                endDate: endDate || null
            },
            data: {
                direct_payments_total: directTotal,
                credit_payments_total: creditTotal,
                total_income: totalIncome,
                transactions: allTransactions
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, message: "Internal server error" });
    }
});

router.get("/receivables", async (req, res) => {
    try {
        let { startDate, endDate } = req.query;

        // Default dates: start of current month and today
        if (!startDate) {
            const today = new Date();
            startDate = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
        }
        if (!endDate) {
            endDate = new Date().toISOString().split('T')[0];
        }

        const dateFilter = {
            gte: new Date(startDate),
            lte: new Date(endDate)
        };

        // Find installments that have a deadline within the range
        const installments = await prisma.reservationCreditInstallment.findMany({
            where: {
                credit_installment_deadline: dateFilter
            },
            include: {
                reservation_credit_payment: true,
                reservation_credit_plain: {
                    include: {
                        reservation_list: {
                            include: { Client: true }
                        }
                    }
                }
            }
        });

        const transactions = installments.map(inst => {
            const totalAmount = Number(inst.credit_installment_mount) + Number(inst.credit_installment_interest);
            const paidAmount = inst.reservation_credit_payment
                .filter(p => p.credit_payment_status === "COMPLETED")
                .reduce((sum, p) => sum + Number(p.credit_payment_mount), 0);

            return {
                installment_id: inst.credit_installment_id,
                deadline: inst.credit_installment_deadline,
                total_amount: totalAmount,
                paid_amount: paidAmount,
                pending_amount: totalAmount - paidAmount,
                status: paidAmount >= totalAmount ? "PAID" : "PENDING",
                client: `${inst.reservation_credit_plain.reservation_list.Client.client_names} ${inst.reservation_credit_plain.reservation_list.Client.client_lastnames}`
            };
        });

        const totalDebt = transactions.reduce((sum, t) => sum + t.total_amount, 0);
        const totalPaid = transactions.reduce((sum, t) => sum + t.paid_amount, 0);
        const totalReceivable = transactions.reduce((sum, t) => sum + t.pending_amount, 0);

        res.json({
            status: 200,
            message: "Reporte de cuentas por cobrar generado",
            meta: {
                startDate: startDate || null,
                endDate: endDate || null
            },
            data: {
                total_debt_in_period: totalDebt,
                total_paid_in_period: totalPaid,
                total_receivable: totalReceivable,
                transactions: transactions
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, message: "Internal server error" });
    }
});

export default router;
