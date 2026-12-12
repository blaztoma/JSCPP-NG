#include <cctype>
#include <iomanip>
#include <iostream>
#include <string>

using namespace std;

int main() {
    string tekstas = "labas!";
    auto rasta = tekstas.find("a");
    int pozicija = -1;
    if (rasta != string::npos) {
        pozicija = rasta;
    }
    cout << pozicija << "\n";
    auto rasta_2 = tekstas.rfind("a");
    int pozicija_2 = -1;
    if (rasta_2 != string::npos) {
        pozicija_2 = rasta_2;
    }
    cout << pozicija_2 << "\n";
    cout << tekstas[1] << "\n";
    cout << tekstas[(int) tekstas.size() - 1] << "\n";
    cout << tekstas.substr(1, 3) << "\n";
    string tekstas_2 = tekstas;
    for (char& raide : tekstas_2) {
        raide = toupper(raide);
    }
    cout << tekstas_2 << "\n";
    string tekstas_3 = "LABAS RYTAS";
    for (char& raide_2 : tekstas_3) {
        raide_2 = tolower(raide_2);
    }
    cout << tekstas_3 << "\n";
    string tekstas_4 = "laBAS rYTAS";
    bool zodzio_pradzia = true;
    for (char& raide_3 : tekstas_4) {
        raide_3 = zodzio_pradzia ? toupper(raide_3) : tolower(raide_3);
        zodzio_pradzia = !isalpha(raide_3);
    }
    cout << tekstas_4 << "\n";
    cout << "Ąžuolas😀" << "\n";
    cout << tekstas.size() << "\n";
    string tekstas_5 = "\t labas \n";
    tekstas_5.erase(0, tekstas_5.find_first_not_of(' '));
    tekstas_5.erase(tekstas_5.find_last_not_of(' ') + 1);
    cout << tekstas_5 << "\n";
    cout << right << setw(8) << tekstas << "\n";
    return 0;
}
