<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class ThongBaoMail extends Mailable
{
    public function __construct(
        public string $tieuDe,
        public string $noiDung,
        public ?string $duongDan = null,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: '[Smart Scheduling] ' . $this->tieuDe);
    }

    public function content(): Content
    {
        return new Content(view: 'emails.thong-bao', with: [
            'tieuDe' => $this->tieuDe,
            'noiDung' => $this->noiDung,
            'url' => $this->duongDan
                ? rtrim(env('FRONTEND_URL', 'http://localhost:5173'), '/') . $this->duongDan
                : null,
        ]);
    }
}
