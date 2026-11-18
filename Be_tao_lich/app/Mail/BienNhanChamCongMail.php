<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Email biên nhận ngắn gửi cho nhân viên sau khi Check-in hoặc Check-out thành công.
 * Không chứa link xác nhận vì nhân viên đã chụp ảnh trực tiếp khi check-in.
 */
class BienNhanChamCongMail extends Mailable
{
    use Queueable, SerializesModels;

    public array $thongTin;

    public function __construct(array $thongTin)
    {
        $this->thongTin = $thongTin;
    }

    public function envelope(): Envelope
    {
        $loai = $this->thongTin['loai'] ?? 'Check-in';
        $tenCa = $this->thongTin['ten_ca'] ?? 'Ca làm việc';

        return new Envelope(
            subject: "[Smart Scheduling] Biên nhận {$loai} - {$tenCa}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.cham-cong-bien-nhan',
            with: ['thongTin' => $this->thongTin],
        );
    }
}
