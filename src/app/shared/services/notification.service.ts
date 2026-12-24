import {
    Injectable,
    inject,
} from '@angular/core';

import {
    MatSnackBar,
    MatSnackBarConfig,
} from '@angular/material/snack-bar';

export type NotificationType =
    | 'success'
    | 'error'
    | 'warning'
    | 'info';

@Injectable({
    providedIn: 'root',
})
export class NotificationService {

    private readonly snackBar: MatSnackBar =
        inject(MatSnackBar);

    success(message: string): void {

        this.show(
            message,
            'success',
            4000,
        );
    }

    error(message: string): void {

        this.show(
            message,
            'error',
            8000,
        );
    }

    warning(message: string): void {

        this.show(
            message,
            'warning',
            6000,
        );
    }

    info(message: string): void {

        this.show(
            message,
            'info',
            4000,
        );
    }

    dismiss(): void {

        this.snackBar.dismiss();
    }

    private show(
        message: string,
        type: NotificationType,
        duration: number,
    ): void {

        const normalizedMessage: string =
            message.trim();

        if (normalizedMessage.length === 0) {

            return;
        }

        const config: MatSnackBarConfig = {

            duration,

            horizontalPosition: 'end',

            verticalPosition: 'bottom',

            panelClass: [
                'transferflow-notification',
                `transferflow-notification-${type}`,
            ],

            politeness:
                type === 'error'
                    ? 'assertive'
                    : 'polite',
        };

        this.snackBar.open(
            normalizedMessage,
            'Fechar',
            config,
        );
    }
}
