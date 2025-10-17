import express from 'express';
import { createPayment, getPaymentById, updatePaymentStatus } from '../dataAcces/paymentDAO.js';
import { AppError } from '../utils/appError.js';

const router = express.Router();

// Generar un nuevo pago y devolver la URL de pago
router.post('/payments', async (req, res, next) => {
    try {
        const { amount, currency = 'USD' } = req.body;
        
        if (!amount || amount <= 0) {
            return next(new AppError('El monto del pago es requerido y debe ser mayor a 0', 400));
        }

        const payment = await createPayment(amount, currency);
        
        const paymentUrl = `${req.protocol}://${req.get('host')}/payment.html?paymentid=${payment._id}`;
        
        res.status(201).json({
            status: 'success',
            data: {
                paymentUrl,
                paymentId: payment._id
            }
        });
    } catch (error) {
        next(new AppError('Error al crear el pago', 500));
    }
});

// Obtener información de un pago específico
router.get('/payments/:id', async (req, res, next) => {
    try {
        const payment = await getPaymentById(req.params.id);
        
        if (!payment) {
            return next(new AppError('Pago no encontrado', 404));
        }

        res.json({
            status: 'success',
            data: { payment }
        });
    } catch (error) {
        next(new AppError('Error al obtener el pago', 500));
    }
});

// Procesar un pago
router.post('/payments/:id/proccess', async (req, res, next) => {
    try {
        const payment = await getPaymentById(req.params.id);
        
        if (!payment) {
            return next(new AppError('Pago no encontrado', 404));
        }

        if (payment.status === 'completed') {
            return res.json({
                status: 'success',
                message: 'El pago ya fue procesado anteriormente',
                data: { payment }
            });
        }

        const updatedPayment = await updatePaymentStatus(req.params.id, 'completed');

        res.json({
            status: 'success',
            message: 'Pago procesado exitosamente',
            data: { payment: updatedPayment }
        });
    } catch (error) {
        next(new AppError('Error al procesar el pago', 500));
    }
});

export default router;