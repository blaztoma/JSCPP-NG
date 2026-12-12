#include <iostream>
#include <string>
using namespace std;

int main(){string s="labas";string part=s.substr(1,2);part[0]='X';cout<<s<<" "<<part;return 0;}
