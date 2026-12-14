# Fabrique la PKI fictive du TP du module 3 (Logivia, noms en .example).
# Les fichiers .pem produits sont gardés dans le dépôt : relancer ce script
# change les clés et les signatures, donc les empreintes citées dans m3.mjs.
# Usage : python3 generer.py   (bibliothèque Python « cryptography »)
import datetime as dt
from cryptography import x509
from cryptography.x509.oid import NameOID, ExtendedKeyUsageOID
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec, rsa

def name(cn):
    return x509.Name([
        x509.NameAttribute(NameOID.COUNTRY_NAME, 'FR'),
        x509.NameAttribute(NameOID.ORGANIZATION_NAME, 'Logivia (fictif)'),
        x509.NameAttribute(NameOID.COMMON_NAME, cn),
    ])

def utc(s):
    return dt.datetime.fromisoformat(s).replace(tzinfo=dt.timezone.utc)

def cert(subject, issuer, key, signer, start, end, serial, ca=False, path=None, sans=None, aki=None):
    b = (x509.CertificateBuilder().subject_name(subject).issuer_name(issuer)
         .public_key(key.public_key()).serial_number(serial)
         .not_valid_before(utc(start)).not_valid_after(utc(end))
         .add_extension(x509.SubjectKeyIdentifier.from_public_key(key.public_key()), critical=False))
    if aki is not None:
        b = b.add_extension(x509.AuthorityKeyIdentifier.from_issuer_public_key(aki), critical=False)
    if ca:
        b = (b.add_extension(x509.BasicConstraints(ca=True, path_length=path), critical=True)
              .add_extension(x509.KeyUsage(False, False, False, False, False, True, True, False, False), critical=True))
    else:
        b = (b.add_extension(x509.BasicConstraints(ca=False, path_length=None), critical=True)
              .add_extension(x509.KeyUsage(True, False, False, False, False, False, False, False, False), critical=True)
              .add_extension(x509.ExtendedKeyUsage([ExtendedKeyUsageOID.SERVER_AUTH]), critical=False)
              .add_extension(x509.SubjectAlternativeName([x509.DNSName(n) for n in sans]), critical=False))
    return b.sign(signer, hashes.SHA256())

def write(path, c):
    with open(path, 'wb') as f:
        f.write(c.public_bytes(serialization.Encoding.PEM))

root_key = ec.generate_private_key(ec.SECP384R1())
inter_key = ec.generate_private_key(ec.SECP256R1())
portail_key = ec.generate_private_key(ec.SECP256R1())
wms_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)

root = cert(name('Logivia Racine Demo'), name('Logivia Racine Demo'), root_key, root_key,
            '2025-01-01T00:00:00', '2040-12-31T23:59:59', 0x1001, ca=True, path=1)
inter = cert(name('Logivia Serveurs Demo'), root.subject, inter_key, root_key,
             '2025-01-02T00:00:00', '2030-12-31T23:59:59', 0x2002, ca=True, path=0, aki=root_key.public_key())
portail = cert(name('portail.logivia.example'), inter.subject, portail_key, inter_key,
               '2026-09-01T00:00:00', '2027-03-19T23:59:59', 0x3A51,
               sans=['portail.logivia.example', 'suivi.logivia.example'], aki=inter_key.public_key())
wms = cert(name('wms.logivia.example'), name('wms.logivia.example'), wms_key, wms_key,
           '2025-11-30T00:00:00', '2026-11-30T23:59:59', 0x01,
           sans=['wms.logivia.example'])

write('racine-logivia.pem', root)
write('intermediaire-logivia.pem', inter)
write('portail.pem', portail)
write('api-entrepot.pem', wms)
