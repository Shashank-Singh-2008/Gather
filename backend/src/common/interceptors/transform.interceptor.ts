import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  success: boolean;
  data: T;
  message?: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    return next.handle().pipe(
      map((res) => {
        // If response already has a structure with success: true, return directly
        if (res && typeof res === 'object' && 'success' in res && 'data' in res) {
          return res;
        }

        let message = 'Operation successful';
        let data = res;

        if (res && typeof res === 'object' && 'message' in res && !('data' in res)) {
          message = res.message;
          const { message: _, ...rest } = res;
          data = Object.keys(rest).length > 0 ? rest : true;
        }

        return {
          success: true,
          data,
          message,
        };
      }),
    );
  }
}
